import type {
  GdcrUpdateState,
  LanguageMode,
  SavedProject,
  UnitSystem,
  ViewMode,
} from '../types/gdcr';

const KEYS = {
  savedProjects: 'cgdcr_saved_projects_v1',
  bookmarks: 'cgdcr_bookmarks_v1',
  prefs: 'cgdcr_prefs_v1',
  geminiKey: 'cgdcr_gemini_api_key',
  geminiModel: 'cgdcr_gemini_model',
  updateState: 'cgdcr_online_updates_v1',
  updateFeedUrl: 'cgdcr_update_feed_url_v1',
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

export function loadOnlineUpdateState(): GdcrUpdateState {
  try {
    const raw = localStorage.getItem(KEYS.updateState);
    if (!raw) return { pack: null, lastCheckedAt: null, sourceUrl: './gdcr-updates.json' };
    const parsed = JSON.parse(raw) as Partial<GdcrUpdateState>;
    return {
      pack: parsed.pack ?? null,
      lastCheckedAt: typeof parsed.lastCheckedAt === 'string' ? parsed.lastCheckedAt : null,
      sourceUrl: typeof parsed.sourceUrl === 'string' ? parsed.sourceUrl : './gdcr-updates.json',
    };
  } catch {
    return { pack: null, lastCheckedAt: null, sourceUrl: './gdcr-updates.json' };
  }
}

export function saveOnlineUpdateState(state: GdcrUpdateState): void {
  try {
    localStorage.setItem(KEYS.updateState, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function clearOnlineUpdateState(): void {
  try {
    localStorage.removeItem(KEYS.updateState);
  } catch {
    // ignore
  }
}

export function loadCustomUpdateFeedUrl(): string {
  try {
    return localStorage.getItem(KEYS.updateFeedUrl) ?? '';
  } catch {
    return '';
  }
}

export function saveCustomUpdateFeedUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (trimmed) localStorage.setItem(KEYS.updateFeedUrl, trimmed);
    else localStorage.removeItem(KEYS.updateFeedUrl);
  } catch {
    // ignore
  }
}

