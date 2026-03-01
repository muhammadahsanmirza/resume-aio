import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CVDocument,
  CVListItem,
  CVCategory,
  CVVersion,
  CVShare,
  CVData,
  Profile,
} from "../types";

// ─── Row helpers ────────────────────────────────────────────────────────────

function rowToCV(row: Record<string, unknown>): CVDocument {
  const cvData = (row.cv_data ?? {}) as CVData;
  return {
    id: row.id as string,
    name: row.name as string,
    category: row.category as CVCategory,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    ...cvData,
  };
}

function cvToData(cv: CVDocument): CVData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, name, category, createdAt, updatedAt, ...data } = cv;
  return data;
}

function rowToVersion(row: Record<string, unknown>): CVVersion {
  return {
    id: row.id as string,
    cvId: row.cv_id as string,
    userId: row.user_id as string,
    versionName: row.version_name as string,
    versionNumber: row.version_number as number,
    cvData: row.cv_data as CVData,
    createdAt: row.created_at as string,
  };
}

function rowToShare(row: Record<string, unknown>): CVShare {
  return {
    id: row.id as string,
    cvId: row.cv_id as string,
    userId: row.user_id as string,
    slug: row.slug as string,
    isPublished: row.is_published as boolean,
    allowPdfDownload: row.allow_pdf_download as boolean,
    viewCount: row.view_count as number,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// ─── CV CRUD ────────────────────────────────────────────────────────────────

export async function fetchCVList(
  supabase: SupabaseClient,
  userId: string
): Promise<CVListItem[]> {
  const { data, error } = await supabase
    .from("cvs")
    .select(
      `id, name, category, created_at, updated_at,
       cv_versions(id),
       cv_shares(slug, is_published)`
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("fetchCVList:", error.message);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category as CVCategory,
    updatedAt: row.updated_at,
    createdAt: row.created_at,
    versionCount: (row.cv_versions as unknown[])?.length ?? 0,
    isPublished:
      (row.cv_shares as { is_published: boolean }[] | null)?.[0]
        ?.is_published ?? false,
    slug:
      (row.cv_shares as { slug: string }[] | null)?.[0]?.slug ?? null,
  }));
}

export async function fetchCVById(
  supabase: SupabaseClient,
  id: string
): Promise<CVDocument | null> {
  const { data, error } = await supabase
    .from("cvs")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    console.error("fetchCVById:", error?.message);
    return null;
  }

  return rowToCV(data as Record<string, unknown>);
}

export async function insertCV(
  supabase: SupabaseClient,
  cv: CVDocument,
  userId: string
): Promise<CVDocument | null> {
  const cvData = cvToData(cv);

  const { data, error } = await supabase
    .from("cvs")
    .insert({
      id: cv.id,
      user_id: userId,
      name: cv.name,
      category: cv.category,
      cv_data: cvData,
    })
    .select()
    .single();

  if (error || !data) {
    console.error("insertCV:", error?.message);
    return null;
  }

  return rowToCV(data as Record<string, unknown>);
}

export async function updateCVInDB(
  supabase: SupabaseClient,
  id: string,
  name: string,
  cvData: CVData
): Promise<void> {
  const { error } = await supabase
    .from("cvs")
    .update({
      name,
      cv_data: cvData,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("updateCVInDB:", error.message);
  }
}

export async function deleteCVFromDB(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.from("cvs").delete().eq("id", id);
  if (error) console.error("deleteCVFromDB:", error.message);
}

// ─── Versions ───────────────────────────────────────────────────────────────

export async function fetchVersions(
  supabase: SupabaseClient,
  cvId: string
): Promise<CVVersion[]> {
  const { data, error } = await supabase
    .from("cv_versions")
    .select("*")
    .eq("cv_id", cvId)
    .order("version_number", { ascending: false });

  if (error) {
    console.error("fetchVersions:", error.message);
    return [];
  }

  return (data ?? []).map((row) => rowToVersion(row as Record<string, unknown>));
}

export async function insertVersion(
  supabase: SupabaseClient,
  cvId: string,
  userId: string,
  versionName: string,
  cvData: CVData
): Promise<CVVersion | null> {
  // Count existing versions for this CV to determine version_number
  const { count } = await supabase
    .from("cv_versions")
    .select("id", { count: "exact", head: true })
    .eq("cv_id", cvId);

  const versionNumber = (count ?? 0) + 1;

  const { data, error } = await supabase
    .from("cv_versions")
    .insert({
      cv_id: cvId,
      user_id: userId,
      version_name: versionName,
      version_number: versionNumber,
      cv_data: cvData,
    })
    .select()
    .single();

  if (error || !data) {
    console.error("insertVersion:", error?.message);
    return null;
  }

  return rowToVersion(data as Record<string, unknown>);
}

// ─── Shares ─────────────────────────────────────────────────────────────────

export async function fetchShare(
  supabase: SupabaseClient,
  cvId: string
): Promise<CVShare | null> {
  const { data, error } = await supabase
    .from("cv_shares")
    .select("*")
    .eq("cv_id", cvId)
    .single();

  if (error || !data) return null;

  return rowToShare(data as Record<string, unknown>);
}

export async function upsertShare(
  supabase: SupabaseClient,
  cvId: string,
  userId: string,
  updates: { slug: string; isPublished: boolean; allowPdfDownload: boolean }
): Promise<CVShare | null> {
  const { data, error } = await supabase
    .from("cv_shares")
    .upsert(
      {
        cv_id: cvId,
        user_id: userId,
        slug: updates.slug,
        is_published: updates.isPublished,
        allow_pdf_download: updates.allowPdfDownload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cv_id" }
    )
    .select()
    .single();

  if (error || !data) {
    console.error("upsertShare:", error?.message);
    return null;
  }

  return rowToShare(data as Record<string, unknown>);
}

export async function checkSlugAvailable(
  supabase: SupabaseClient,
  slug: string,
  excludeCvId?: string
): Promise<boolean> {
  const query = supabase
    .from("cv_shares")
    .select("id, cv_id")
    .eq("slug", slug);

  const { data } = await query;
  if (!data || data.length === 0) return true;
  if (excludeCvId && data.length === 1 && data[0].cv_id === excludeCvId)
    return true;
  return false;
}

// ─── Public viewer ──────────────────────────────────────────────────────────

export async function getPublicCV(
  supabase: SupabaseClient,
  slug: string
): Promise<{ cv: CVDocument; share: CVShare } | null> {
  const { data: share, error } = await supabase
    .from("cv_shares")
    .select(`*, cvs(*)`)
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !share) return null;

  const cvRow = (share as { cvs: Record<string, unknown> }).cvs;
  if (!cvRow) return null;

  // Increment view count (fire-and-forget)
  supabase
    .from("cv_shares")
    .update({ view_count: ((share as { view_count: number }).view_count ?? 0) + 1 })
    .eq("id", share.id)
    .then(() => {});

  return {
    cv: rowToCV(cvRow),
    share: rowToShare(share as Record<string, unknown>),
  };
}

// ─── Profile ────────────────────────────────────────────────────────────────

export async function ensureProfile(
  supabase: SupabaseClient,
  userId: string,
  email: string,
  fullName?: string | null,
  avatarUrl?: string | null
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      { id: userId, email, full_name: fullName ?? null, avatar_url: avatarUrl ?? null },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error || !data) {
    console.error("ensureProfile:", error?.message);
    return null;
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name ?? null,
    avatarUrl: data.avatar_url ?? null,
  };
}

// ─── Export helper (re-exported for storage compat) ─────────────────────────

export function cvToStorageData(cv: CVDocument): CVData {
  return cvToData(cv);
}
