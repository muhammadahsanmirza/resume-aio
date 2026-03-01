"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCVContext } from "@/lib/context";
import { createClient } from "@/lib/supabase/client";
import { checkSlugAvailable } from "@/lib/supabase/queries";
import { nanoid } from "nanoid";
import {
  Link as LinkIcon,
  Copy,
  Globe,
  EyeOff,
  Loader2,
  Check,
} from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

export function ShareModal({ open, onClose }: Props) {
  const { currentCV, share, loadShare, updateShare } = useCVContext();
  const supabase = createClient();

  const [slug, setSlug] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [allowPdf, setAllowPdf] = useState(true);
  const [slugError, setSlugError] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load existing share data when modal opens
  useEffect(() => {
    if (open && currentCV) {
      loadShare(currentCV.id).then(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, currentCV?.id]);

  // Populate form from existing share
  useEffect(() => {
    if (share) {
      setSlug(share.slug);
      setIsPublished(share.isPublished);
      setAllowPdf(share.allowPdfDownload);
    } else if (currentCV) {
      // Auto-generate slug
      const base = slugify(currentCV.personalInfo.fullName || currentCV.name);
      setSlug(base ? `${base}-${nanoid(6)}` : nanoid(10));
      setIsPublished(false);
      setAllowPdf(true);
    }
  }, [share, currentCV]);

  const validateSlug = (val: string) => {
    if (!val) return "Slug is required";
    if (!/^[a-z0-9-]+$/.test(val)) return "Only lowercase letters, numbers, and hyphens";
    if (val.length < 3) return "At least 3 characters";
    return "";
  };

  const handleSlugChange = (val: string) => {
    const clean = val.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
    setSlug(clean);
    setSlugError(validateSlug(clean));
  };

  const handleSave = async () => {
    const err = validateSlug(slug);
    if (err) {
      setSlugError(err);
      return;
    }
    // Check slug availability
    const available = await checkSlugAvailable(supabase, slug, currentCV?.id);
    if (!available) {
      setSlugError("This slug is already taken");
      return;
    }
    setSaving(true);
    await updateShare({ slug, isPublished, allowPdfDownload: allowPdf });
    setSaving(false);
  };

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/cv/${slug}`
      : `/cv/${slug}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!currentCV) return null;

  return (
    <Modal open={open} onClose={onClose} title="Share CV">
      <div className="space-y-5">
        {/* Publish toggle */}
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center gap-2">
            {isPublished ? (
              <Globe size={16} className="text-green-600" />
            ) : (
              <EyeOff size={16} className="text-gray-400" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-800">
                {isPublished ? "Published" : "Draft"}
              </p>
              <p className="text-xs text-gray-400">
                {isPublished
                  ? "Anyone with the link can view"
                  : "Only you can see this CV"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsPublished((prev) => !prev)}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              isPublished ? "bg-green-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                isPublished ? "translate-x-5.5 left-0.5" : "left-0.5"
              }`}
              style={{ transform: isPublished ? "translateX(20px)" : "translateX(0)" }}
            />
          </button>
        </div>

        {/* Slug */}
        <div>
          <Input
            label="Custom URL"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="your-name-cv"
          />
          {slugError && (
            <p className="text-xs text-red-500 mt-1">{slugError}</p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            Only lowercase letters, numbers, and hyphens
          </p>
        </div>

        {/* Public URL */}
        {slug && !slugError && (
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <LinkIcon size={14} className="text-gray-400 flex-shrink-0" />
            <span className="text-xs text-gray-600 truncate flex-1">{publicUrl}</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium flex-shrink-0"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        )}

        {/* Allow PDF */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={allowPdf}
            onChange={(e) => setAllowPdf(e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600"
          />
          <span className="text-sm text-gray-700">
            Allow PDF download from public page
          </span>
        </label>

        {/* View count */}
        {share && (
          <p className="text-xs text-gray-400">
            Views: <strong>{share.viewCount}</strong>
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !!slugError} className="flex-1">
            {saving ? (
              <Loader2 size={14} className="animate-spin mr-1" />
            ) : null}
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
