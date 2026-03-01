import { CVDocument, CVListItem } from "./types";

const STORAGE_PREFIX = "cv_app_";
const LIST_KEY = `${STORAGE_PREFIX}list`;
const DATA_KEY = (id: string) => `${STORAGE_PREFIX}data_${id}`;
const VERSION_KEY = `${STORAGE_PREFIX}schema_version`;
const CURRENT_VERSION = 1;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function initStorage(): void {
  if (!isBrowser()) return;
  const version = localStorage.getItem(VERSION_KEY);
  if (!version) {
    localStorage.setItem(VERSION_KEY, String(CURRENT_VERSION));
  }
  if (!localStorage.getItem(LIST_KEY)) {
    localStorage.setItem(LIST_KEY, JSON.stringify([]));
  }
}

export function getCVList(): CVListItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(LIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getCVData(id: string): CVDocument | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(DATA_KEY(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCVData(cv: CVDocument): void {
  if (!isBrowser()) return;
  cv.updatedAt = new Date().toISOString();
  localStorage.setItem(DATA_KEY(cv.id), JSON.stringify(cv));

  const list = getCVList();
  const idx = list.findIndex((item) => item.id === cv.id);
  const listItem: CVListItem = {
    id: cv.id,
    name: cv.name,
    category: cv.category,
    updatedAt: cv.updatedAt,
    versionCount: 0,
    isPublished: false,
    slug: null,
  };
  if (idx >= 0) {
    list[idx] = listItem;
  } else {
    list.push(listItem);
  }
  localStorage.setItem(LIST_KEY, JSON.stringify(list));
}

export function deleteCVData(id: string): void {
  if (!isBrowser()) return;
  localStorage.removeItem(DATA_KEY(id));
  const list = getCVList().filter((item) => item.id !== id);
  localStorage.setItem(LIST_KEY, JSON.stringify(list));
}

export function exportAllCVs(): string {
  if (!isBrowser()) return "[]";
  const list = getCVList();
  const allCVs = list
    .map((item) => getCVData(item.id))
    .filter(Boolean) as CVDocument[];
  return JSON.stringify(allCVs, null, 2);
}

export function importCVs(json: string): { imported: number; errors: string[] } {
  const errors: string[] = [];
  let imported = 0;
  try {
    const data = JSON.parse(json);
    const cvs: CVDocument[] = Array.isArray(data) ? data : [data];
    for (const cv of cvs) {
      if (!cv.id || !cv.name || !cv.personalInfo) {
        errors.push(`Skipped invalid CV entry: missing required fields`);
        continue;
      }
      saveCVData(cv);
      imported++;
    }
  } catch {
    errors.push("Invalid JSON format");
  }
  return { imported, errors };
}
