"use client";

import React, { useEffect, useCallback, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Link as LinkIcon,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Undo,
  Redo,
  Unlink,
  Type,
  Strikethrough,
} from "lucide-react";

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** minimal=true → single-line, inline-only. Used for individual bullets. */
  minimal?: boolean;
  className?: string;
  onEnter?: () => void;
  /** Compact toolbar — good for small areas like project descriptions */
  compact?: boolean;
}

// ── Toolbar Button ──────────────────────────────────────────────────────────

function ToolbarBtn({
  active,
  onClick,
  title,
  disabled,
  children,
}: {
  active?: boolean;
  onClick: (e: React.MouseEvent) => void;
  title: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick(e);
      }}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded-md transition-all duration-150 ${
        active
          ? "bg-blue-100 text-blue-700 shadow-sm"
          : disabled
          ? "text-gray-300 cursor-not-allowed"
          : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-5 bg-gray-200 mx-0.5 flex-shrink-0" />;
}

// ── Link Dialog ─────────────────────────────────────────────────────────────

function LinkDialog({
  initialUrl,
  onSubmit,
  onCancel,
}: {
  initialUrl: string;
  onSubmit: (url: string) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState(initialUrl);
  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-white border border-gray-200 rounded-lg shadow-lg">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://..."
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); onSubmit(url); }
          if (e.key === "Escape") onCancel();
        }}
        className="text-xs border border-gray-200 rounded px-2 py-1.5 w-52 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <button
        onClick={() => onSubmit(url)}
        className="text-xs px-2 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium"
      >
        Save
      </button>
      <button
        onClick={onCancel}
        className="text-xs px-2 py-1.5 text-gray-500 rounded hover:bg-gray-100 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}

// ── Main Editor ─────────────────────────────────────────────────────────────

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  minimal = false,
  className,
  onEnter,
  compact = false,
}: RichTextEditorProps) {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        bulletList: minimal ? false : {},
        orderedList: minimal ? false : {},
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
        heading: minimal ? false : { levels: [1, 2] },
        code: false,
        strike: minimal ? false : {},
      }),
      Link.configure({ openOnClick: false, autolink: true }),
      ...(minimal
        ? []
        : [
            Underline,
            Highlight.configure({ multicolor: false }),
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            Placeholder.configure({
              placeholder: placeholder || "Start typing...",
              showOnlyCurrent: true,
            }),
          ]),
    ],
    content: value || "",
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      onChange(html === "<p></p>" ? "" : html);
    },
    editorProps: {
      attributes: {
        class: "focus:outline-none",
        ...(minimal && placeholder ? { "data-placeholder": placeholder } : {}),
      },
      handleKeyDown: (_view, event) => {
        if (minimal && event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          onEnter?.();
          return true;
        }
        return false;
      },
    },
  });

  // Sync external value changes
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const current = editor.getHTML();
    const normalised = value || "";
    if (normalised !== current && !(normalised === "" && current === "<p></p>")) {
      editor.commands.setContent(normalised, { emitUpdate: false });
    }
  }, [value, editor]);

  const setLink = useCallback(
    (url: string) => {
      if (!editor) return;
      if (!url) {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
      } else {
        const href = url.startsWith("http") ? url : `https://${url}`;
        editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
      }
      setLinkDialogOpen(false);
    },
    [editor]
  );

  if (!editor) return null;

  // ── Minimal mode (single bullet line) ──────────────────────────────────────
  if (minimal) {
    return (
      <div
        className={`px-2.5 py-1.5 text-sm border border-gray-200 rounded-lg bg-white
          focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400
          transition-all duration-200 ${className ?? ""}`}
      >
        <EditorContent editor={editor} />
      </div>
    );
  }

  const iconSize = compact ? 13 : 14;

  // ── Full mode ──────────────────────────────────────────────────────────────
  return (
    <div
      className={`border border-gray-200 rounded-xl bg-white overflow-hidden
        focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400
        transition-all duration-200 shadow-sm ${className ?? ""}`}
    >
      {/* Main toolbar */}
      <div
        className={`flex items-center flex-wrap gap-0.5 border-b border-gray-100 bg-gray-50/80 ${
          compact ? "px-2 py-1" : "px-3 py-1.5"
        }`}
      >
        {/* Text style group */}
        <ToolbarBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold (⌘B)"
        >
          <Bold size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (⌘I)"
        >
          <Italic size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline (⌘U)"
        >
          <UnderlineIcon size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <Strikethrough size={iconSize} />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Headings */}
        {!compact && (
          <>
            <ToolbarBtn
              active={editor.isActive("heading", { level: 1 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 1 }).run()
              }
              title="Heading 1"
            >
              <Heading1 size={iconSize} />
            </ToolbarBtn>
            <ToolbarBtn
              active={editor.isActive("heading", { level: 2 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              title="Heading 2"
            >
              <Heading2 size={iconSize} />
            </ToolbarBtn>
            <ToolbarBtn
              active={editor.isActive("paragraph")}
              onClick={() => editor.chain().focus().setParagraph().run()}
              title="Paragraph"
            >
              <Type size={iconSize} />
            </ToolbarBtn>
            <ToolbarDivider />
          </>
        )}

        {/* Lists */}
        <ToolbarBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <List size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
        >
          <ListOrdered size={iconSize} />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Alignment */}
        {!compact && (
          <>
            <ToolbarBtn
              active={editor.isActive({ textAlign: "left" })}
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
              title="Align Left"
            >
              <AlignLeft size={iconSize} />
            </ToolbarBtn>
            <ToolbarBtn
              active={editor.isActive({ textAlign: "center" })}
              onClick={() =>
                editor.chain().focus().setTextAlign("center").run()
              }
              title="Align Center"
            >
              <AlignCenter size={iconSize} />
            </ToolbarBtn>
            <ToolbarBtn
              active={editor.isActive({ textAlign: "right" })}
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
              title="Align Right"
            >
              <AlignRight size={iconSize} />
            </ToolbarBtn>
            <ToolbarBtn
              active={editor.isActive({ textAlign: "justify" })}
              onClick={() =>
                editor.chain().focus().setTextAlign("justify").run()
              }
              title="Justify"
            >
              <AlignJustify size={iconSize} />
            </ToolbarBtn>
            <ToolbarDivider />
          </>
        )}

        {/* Extras */}
        <ToolbarBtn
          active={editor.isActive("highlight")}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          title="Highlight"
        >
          <Highlighter size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("link")}
          onClick={() => {
            if (editor.isActive("link")) {
              editor.chain().focus().unsetLink().run();
            } else {
              setLinkDialogOpen(true);
            }
          }}
          title={editor.isActive("link") ? "Remove Link" : "Add Link"}
        >
          {editor.isActive("link") ? (
            <Unlink size={iconSize} />
          ) : (
            <LinkIcon size={iconSize} />
          )}
        </ToolbarBtn>

        {/* Spacer + undo/redo */}
        <div className="flex-1" />
        <ToolbarBtn
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (⌘Z)"
        >
          <Undo size={iconSize} />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo (⌘⇧Z)"
        >
          <Redo size={iconSize} />
        </ToolbarBtn>
      </div>

      {/* Link dialog */}
      {linkDialogOpen && (
        <div className="px-3 py-2 border-b border-gray-100 bg-gray-50/50">
          <LinkDialog
            initialUrl={editor.getAttributes("link").href ?? ""}
            onSubmit={setLink}
            onCancel={() => setLinkDialogOpen(false)}
          />
        </div>
      )}

      {/* Content area */}
      <div
        className={`prose prose-sm max-w-none ${compact ? "px-3 py-2 min-h-[80px]" : "px-4 py-3 min-h-[120px]"}`}
        style={{ position: "relative" }}
      >
        {/* Only show manual placeholder if the Placeholder extension isn't available */}
        {!Placeholder && editor.isEmpty && placeholder && (
          <span
            className="absolute text-gray-400 pointer-events-none select-none"
            style={{ top: compact ? "8px" : "12px", left: compact ? "12px" : "16px", fontSize: 14 }}
          >
            {placeholder}
          </span>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

/** Strip HTML tags — used to check if rich-text content is effectively empty */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}
