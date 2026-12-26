import type { LanguageMode, SavedProject, UnitSystem, ViewMode } from '../types/gdcr';

const KEYS = {
  savedProjects: 'cgdcr_saved_projects_v1',
  bookmarks: 'cgdcr_bookmarks_v1',
  prefs: 'cgdcr_prefs_v1',
  geminiKey: 'cgdcr_gemini_api_key',
  geminiModel: 'cgdcr_gemini_model',
};

export interface UserPrefs {
  language: LanguageMode;
  viewMode: ViewMode;
  unitSystem: UnitSystem;
}

export function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(KEYS.prefs);
    if (!raw) return { language: 'both', viewMode: 'pro', unitSystem: 'metric' };
    const p = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      language: p.language === 'en' || p.language === 'gu' || p.language === 'both' ? p.language : 'both',
      viewMode: p.viewMode === 'simple' || p.viewMode === 'pro' ? p.viewMode : 'pro',
      unitSystem: p.unitSystem === 'metric' || p.unitSystem === 'gujarat' ? p.unitSystem : 'metric',
    };
  } catch {
    return { language: 'both', viewMode: 'pro', unitSystem: 'metric' };
  }
}

export function savePrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // ignore storage errors in restricted webviews
  }
}

export function loadSavedProjects(): SavedProject[] {
  try {
    const raw = localStorage.getItem(KEYS.savedProjects);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function persistSavedProjects(projects: SavedProject[]): void {
  try {
    localStorage.setItem(KEYS.savedProjects, JSON.stringify(projects));
  } catch {
    // ignore
  }
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.bookmarks);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function persistBookmarks(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.bookmarks, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadGeminiKey(): string {
  try {
    return sessionStorage.getItem(KEYS.geminiKey) ?? '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key: string): void {
  try {
    if (key.trim()) sessionStorage.setItem(KEYS.geminiKey, key.trim());
    else sessionStorage.removeItem(KEYS.geminiKey);
  } catch {
    // ignore
  }
}

export function loadGeminiModel(): string {
  try {
    return sessionStorage.getItem(KEYS.geminiModel) || 'gemini-3.6-flash';
  } catch {
    return 'gemini-3.6-flash';
  }
}

export function saveGeminiModel(model: string): void {
  try {
    sessionStorage.setItem(KEYS.geminiModel, model.trim() || 'gemini-3.6-flash');
  } catch {
    // ignore
  }
}
