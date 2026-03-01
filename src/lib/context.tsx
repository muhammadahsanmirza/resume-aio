"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { createClient } from "./supabase/client";
import {
  fetchCVList,
  fetchCVById,
  insertCV,
  updateCVInDB,
  deleteCVFromDB,
  fetchVersions,
  insertVersion,
  fetchShare,
  upsertShare,
  ensureProfile,
  cvToStorageData,
} from "./supabase/queries";
import { createEmptyCV } from "./defaults";
import {
  CVDocument,
  CVListItem,
  CVCategory,
  CVVersion,
  CVShare,
  Profile,
} from "./types";

interface CVContextValue {
  // Auth
  user: User | null;
  profile: Profile | null;
  isInitialized: boolean;
  // CV list
  cvList: CVListItem[];
  isLoadingList: boolean;
  refreshList: () => Promise<void>;
  // CV operations
  createCV: (name: string, category: CVCategory) => Promise<CVDocument | null>;
  duplicateCV: (id: string) => Promise<CVDocument | null>;
  removeCV: (id: string) => Promise<void>;
  // Current CV (builder)
  currentCV: CVDocument | null;
  setCurrentCV: (cv: CVDocument | null) => void;
  updateCurrentCV: (updates: Partial<CVDocument>) => void;
  isSaving: boolean;
  loadCV: (id: string) => Promise<CVDocument | null>;
  // Versions
  versions: CVVersion[];
  isLoadingVersions: boolean;
  loadVersions: (cvId: string) => Promise<void>;
  saveVersion: (name: string) => Promise<void>;
  restoreVersion: (version: CVVersion) => Promise<void>;
  // Sharing
  share: CVShare | null;
  isLoadingShare: boolean;
  loadShare: (cvId: string) => Promise<void>;
  updateShare: (updates: {
    slug: string;
    isPublished: boolean;
    allowPdfDownload: boolean;
  }) => Promise<CVShare | null>;
}

const CVContext = createContext<CVContextValue | null>(null);

export function CVProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const [cvList, setCvList] = useState<CVListItem[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);

  const [currentCV, setCurrentCV] = useState<CVDocument | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [versions, setVersions] = useState<CVVersion[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);

  const [share, setShare] = useState<CVShare | null>(null);
  const [isLoadingShare, setIsLoadingShare] = useState(false);

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Keep a ref to avoid stale closure in the timer
  const currentCVRef = useRef<CVDocument | null>(null);
  currentCVRef.current = currentCV;

  // ── Auth initialization ──────────────────────────────────────────────────

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await loadCVListForUser(u.id);
        const p = await ensureProfile(
          supabase, u.id, u.email!,
          u.user_metadata?.full_name, u.user_metadata?.avatar_url
        );
        if (mounted) setProfile(p);
      }
      if (mounted) setIsInitialized(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        await loadCVListForUser(u.id);
        const p = await ensureProfile(
          supabase, u.id, u.email!,
          u.user_metadata?.full_name, u.user_metadata?.avatar_url
        );
        if (mounted) setProfile(p);
      } else {
        setCvList([]);
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Debounced auto-save ──────────────────────────────────────────────────

  useEffect(() => {
    if (!currentCV || !user) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      const cv = currentCVRef.current;
      if (!cv) return;
      setIsSaving(true);
      const cvData = cvToStorageData(cv);
      await updateCVInDB(supabase, cv.id, cv.name, cvData);
      setIsSaving(false);
    }, 800);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCV]);

  // ── Helpers ──────────────────────────────────────────────────────────────

  async function loadCVListForUser(userId: string) {
    setIsLoadingList(true);
    const list = await fetchCVList(supabase, userId);
    setCvList(list);
    setIsLoadingList(false);
  }

  // ── CV list operations ───────────────────────────────────────────────────

  const refreshList = useCallback(async () => {
    if (!user) return;
    await loadCVListForUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const createCV = useCallback(
    async (name: string, category: CVCategory): Promise<CVDocument | null> => {
      if (!user) return null;
      const cv = createEmptyCV(name, category);
      const created = await insertCV(supabase, cv, user.id);
      if (created) {
        await loadCVListForUser(user.id);
        toast.success("CV created");
      } else {
        toast.error("Failed to create CV");
      }
      return created;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const duplicateCV = useCallback(
    async (id: string): Promise<CVDocument | null> => {
      if (!user) return null;
      const original = await fetchCVById(supabase, id);
      if (!original) return null;
      const newCV: CVDocument = {
        ...original,
        id: uuidv4(),
        name: `${original.name} (Copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const created = await insertCV(supabase, newCV, user.id);
      if (created) {
        await loadCVListForUser(user.id);
        toast.success("CV duplicated");
      }
      return created;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  const removeCV = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteCVFromDB(supabase, id);
      await loadCVListForUser(user.id);
      toast.success("CV deleted");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user]
  );

  // ── Builder (current CV) operations ─────────────────────────────────────

  const loadCV = useCallback(async (id: string): Promise<CVDocument | null> => {
    return fetchCVById(supabase, id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateCurrentCV = useCallback((updates: Partial<CVDocument>) => {
    setCurrentCV((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  // ── Versions ─────────────────────────────────────────────────────────────

  const loadVersions = useCallback(async (cvId: string) => {
    setIsLoadingVersions(true);
    const v = await fetchVersions(supabase, cvId);
    setVersions(v);
    setIsLoadingVersions(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveVersion = useCallback(
    async (name: string) => {
      if (!currentCV || !user) return;
      const cvData = cvToStorageData(currentCV);
      const version = await insertVersion(supabase, currentCV.id, user.id, name, cvData);
      if (version) {
        setVersions((prev) => [version, ...prev]);
        await refreshList();
        toast.success(`Version "${name}" saved`);
      } else {
        toast.error("Failed to save version");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentCV, user]
  );

  const restoreVersion = useCallback(
    async (version: CVVersion) => {
      if (!currentCV || !user) return;

      // Auto-snapshot current state before restoring
      const currentData = cvToStorageData(currentCV);
      await insertVersion(
        supabase,
        currentCV.id,
        user.id,
        `Auto-save before restore to "${version.versionName}"`,
        currentData
      );

      // Apply and persist the restored data
      await updateCVInDB(supabase, currentCV.id, currentCV.name, version.cvData);
      setCurrentCV({ ...currentCV, ...version.cvData, updatedAt: new Date().toISOString() });
      await loadVersions(currentCV.id);
      toast.success(`Restored to "${version.versionName}"`);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentCV, user]
  );

  // ── Sharing ───────────────────────────────────────────────────────────────

  const loadShare = useCallback(async (cvId: string) => {
    setIsLoadingShare(true);
    const s = await fetchShare(supabase, cvId);
    setShare(s);
    setIsLoadingShare(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateShare = useCallback(
    async (updates: {
      slug: string;
      isPublished: boolean;
      allowPdfDownload: boolean;
    }): Promise<CVShare | null> => {
      if (!currentCV || !user) return null;
      const result = await upsertShare(supabase, currentCV.id, user.id, updates);
      if (result) {
        setShare(result);
        await refreshList();
        toast.success(updates.isPublished ? "CV published" : "Share settings updated");
      } else {
        toast.error("Failed to update share settings");
      }
      return result;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentCV, user]
  );

  return (
    <CVContext.Provider
      value={{
        user,
        profile,
        isInitialized,
        cvList,
        isLoadingList,
        refreshList,
        createCV,
        duplicateCV,
        removeCV,
        currentCV,
        setCurrentCV,
        updateCurrentCV,
        isSaving,
        loadCV,
        versions,
        isLoadingVersions,
        loadVersions,
        saveVersion,
        restoreVersion,
        share,
        isLoadingShare,
        loadShare,
        updateShare,
      }}
    >
      {children}
    </CVContext.Provider>
  );
}

export function useCVContext(): CVContextValue {
  const ctx = useContext(CVContext);
  if (!ctx) throw new Error("useCVContext must be used within CVProvider");
  return ctx;
}
