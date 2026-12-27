import { AMENDMENTS } from '../data/amendments';
import { GDCR_FORMS } from '../data/forms';
import { REGULATION_SECTIONS } from '../data/regulations';
import type {
  AmendmentEntry,
  GdcrFormDefinition,
  GdcrUpdateCheckResult,
  GdcrUpdatePack,
  LocalizedText,
  OfficialSourceLink,
  RegulationSection,
  RegulationStatus,
} from '../types/gdcr';
import { saveOnlineUpdateState } from '../utils/storage';

export const DEFAULT_UPDATE_FEED_URL = './gdcr-updates.json';
export const BUILT_IN_VERSION = '2026.12.27';

export const DEFAULT_OFFICIAL_SOURCES: OfficialSourceLink[] = [
  {
    label: { en: 'UD&UHD Gujarat (CGDCR Notifications)', gu: 'શહેરી વિકાસ વિભાગ (CGDCR જાહેરનામા)' },
    url: 'https://udd.gujarat.gov.in/',
  },
  {
    label: { en: 'Town Planning & Valuation Dept.', gu: 'નગર નિયોજન અને મૂલ્યાંકન વિભાગ' },
    url: 'https://townplanning.gujarat.gov.in/',
  },
  {
    label: { en: 'GARVI Gujarat (Jantri Rates)', gu: 'ગરવી ગુજરાત (જંત્રી દર)' },
    url: 'https://garvi.gujarat.gov.in/',
  },
  {
    label: { en: 'GujRERA Portal', gu: 'ગુજરાત RERA પોર્ટલ' },
    url: 'https://gujrera.gujarat.gov.in/',
  },
];

const VALID_STATUSES = new Set<RegulationStatus>(['in_force', 'proposed', 'withdrawn']);
const VALID_PARTS = new Set(['I', 'II', 'III', 'DEF']);
const VALID_FORM_CATS = new Set(['permission', 'por', 'construction', 'completion', 'noc', 'special']);

function isLocalized(val: unknown): val is LocalizedText {
  if (!val || typeof val !== 'object') return false;
  const v = val as Record<string, unknown>;
  return typeof v.en === 'string' && v.en.trim().length > 0 && typeof v.gu === 'string' && v.gu.trim().length > 0;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateUpdatePack(raw: unknown): GdcrUpdatePack {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid update pack: expected a JSON object.');
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    throw new Error(`Unsupported update pack schemaVersion (${String(obj.schemaVersion)}). Expected 1.`);
  }
  if (typeof obj.feedVersion !== 'string' || !obj.feedVersion.trim()) {
    throw new Error('Update pack missing feedVersion.');
  }
  if (typeof obj.lastUpdated !== 'string' || !obj.lastUpdated.trim()) {
    throw new Error('Update pack missing lastUpdated date.');
  }

  const amendments: AmendmentEntry[] = [];
  if (obj.amendments !== undefined) {
    if (!Array.isArray(obj.amendments)) throw new Error('amendments must be an array.');
    for (const item of obj.amendments) {
      if (!item || typeof item !== 'object') continue;
      const a = item as Record<string, unknown>;
      if (
        typeof a.id !== 'string' ||
        !a.id.trim() ||
        typeof a.date !== 'string' ||
        typeof a.notificationNo !== 'string' ||
        !isLocalized(a.title) ||
        !isLocalized(a.summary) ||
        typeof a.status !== 'string' ||
        !VALID_STATUSES.has(a.status as RegulationStatus)
      ) {
        throw new Error(`Invalid amendment entry: ${String(a.id ?? 'unknown')}`);
      }
      amendments.push({
        id: a.id.trim(),
        date: a.date.trim(),
        sortOrder: typeof a.sortOrder === 'number' && Number.isFinite(a.sortOrder) ? a.sortOrder : 100,
        notificationNo: a.notificationNo.trim(),
        title: { en: a.title.en.trim(), gu: a.title.gu.trim() },
        summary: { en: a.summary.en.trim(), gu: a.summary.gu.trim() },
        impactAreas: Array.isArray(a.impactAreas)
          ? a.impactAreas.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
          : ['Update'],
        status: a.status as RegulationStatus,
        highlight: Boolean(a.highlight ?? true),
        citation: typeof a.citation === 'string' ? a.citation.trim() : undefined,
      });
    }
  }

  const regulations: RegulationSection[] = [];
  if (obj.regulations !== undefined) {
    if (!Array.isArray(obj.regulations)) throw new Error('regulations must be an array.');
    for (const item of obj.regulations) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      if (
        typeof r.id !== 'string' ||
        !r.id.trim() ||
        typeof r.part !== 'string' ||
        !VALID_PARTS.has(r.part) ||
        typeof r.regNumber !== 'string' ||
        !isLocalized(r.title) ||
        !isLocalized(r.summary) ||
        typeof r.status !== 'string' ||
        !VALID_STATUSES.has(r.status as RegulationStatus)
      ) {
        throw new Error(`Invalid regulation entry: ${String(r.id ?? 'unknown')}`);
      }
      regulations.push({
        id: r.id.trim(),
        part: r.part as RegulationSection['part'],
        regNumber: r.regNumber.trim(),
        title: { en: r.title.en.trim(), gu: r.title.gu.trim() },
        summary: { en: r.summary.en.trim(), gu: r.summary.gu.trim() },
        keyPoints: Array.isArray(r.keyPoints) ? r.keyPoints.filter(isLocalized) : [],
        status: r.status as RegulationStatus,
        updatedDate: typeof r.updatedDate === 'string' ? r.updatedDate.trim() : obj.lastUpdated.trim(),
        tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => typeof t === 'string') : [],
        alwaysApplicable: typeof r.alwaysApplicable === 'boolean' ? r.alwaysApplicable : true,
      });
    }
  }

  const forms: GdcrFormDefinition[] = [];
  if (obj.forms !== undefined) {
    if (!Array.isArray(obj.forms)) throw new Error('forms must be an array.');
    for (const item of obj.forms) {
      if (!item || typeof item !== 'object') continue;
      const f = item as Record<string, unknown>;
      if (
        typeof f.id !== 'string' ||
        !f.id.trim() ||
        typeof f.formCode !== 'string' ||
        typeof f.scheduleRef !== 'string' ||
        typeof f.category !== 'string' ||
        !VALID_FORM_CATS.has(f.category) ||
        !isLocalized(f.title) ||
        !isLocalized(f.purpose) ||
        !isLocalized(f.filedBy)
      ) {
        throw new Error(`Invalid form entry: ${String(f.id ?? 'unknown')}`);
      }
      forms.push({
        id: f.id.trim(),
        formCode: f.formCode.trim(),
        scheduleRef: f.scheduleRef.trim(),
        category: f.category as GdcrFormDefinition['category'],
        title: { en: f.title.en.trim(), gu: f.title.gu.trim() },
        purpose: { en: f.purpose.en.trim(), gu: f.purpose.gu.trim() },
        filedBy: { en: f.filedBy.en.trim(), gu: f.filedBy.gu.trim() },
        enclosures: Array.isArray(f.enclosures) ? f.enclosures.filter(isLocalized) : [],
        fields: Array.isArray(f.fields) ? f.fields.filter(isLocalized) : [],
      });
    }
  }

  const officialSources: OfficialSourceLink[] = Array.isArray(obj.officialSources)
    ? obj.officialSources
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .filter((s) => isLocalized(s.label) && typeof s.url === 'string' && isSafeHttpUrl(s.url))
        .map((s) => ({
          label: { en: (s.label as LocalizedText).en, gu: (s.label as LocalizedText).gu },
          url: String(s.url),
        }))
    : DEFAULT_OFFICIAL_SOURCES;

  return {
    schemaVersion: 1,
    feedVersion: obj.feedVersion.trim(),
    lastUpdated: obj.lastUpdated.trim(),
    sourceNote: isLocalized(obj.sourceNote) ? obj.sourceNote : undefined,
    officialSources: officialSources.length > 0 ? officialSources : DEFAULT_OFFICIAL_SOURCES,
    amendments,
    regulations,
    forms,
  };
}

export function mergeAmendments(
  base: AmendmentEntry[] = AMENDMENTS,
  extra?: AmendmentEntry[]
): AmendmentEntry[] {
  if (!extra || extra.length === 0) return [...base].sort((a, b) => b.sortOrder - a.sortOrder);
  const map = new Map<string, AmendmentEntry>();
  for (const item of base) map.set(item.id, item);
  for (const item of extra) map.set(item.id, item);
  return Array.from(map.values()).sort((a, b) => b.sortOrder - a.sortOrder);
}

export function mergeRegulations(
  base: RegulationSection[] = REGULATION_SECTIONS,
  extra?: RegulationSection[]
): RegulationSection[] {
  if (!extra || extra.length === 0) return base;
  const map = new Map<string, RegulationSection>();
  for (const item of base) map.set(item.id, item);
  for (const item of extra) map.set(item.id, item);
  return Array.from(map.values());
}

export function mergeForms(
  base: GdcrFormDefinition[] = GDCR_FORMS,
  extra?: GdcrFormDefinition[]
): GdcrFormDefinition[] {
  if (!extra || extra.length === 0) return base;
  const map = new Map<string, GdcrFormDefinition>();
  for (const item of base) map.set(item.id, item);
  for (const item of extra) map.set(item.id, item);
  return Array.from(map.values());
}

function diffCounts(
  incoming: GdcrUpdatePack,
  prevPack: GdcrUpdatePack | null
): Omit<GdcrUpdateCheckResult, 'ok' | 'upToDate' | 'feedVersion' | 'lastUpdated' | 'pack' | 'checkedAt' | 'error'> {
  const prevAmMap = new Map<string, string>();
  for (const a of mergeAmendments(AMENDMENTS, prevPack?.amendments)) prevAmMap.set(a.id, JSON.stringify(a));
  const prevRegMap = new Map<string, string>();
  for (const r of mergeRegulations(REGULATION_SECTIONS, prevPack?.regulations)) prevRegMap.set(r.id, JSON.stringify(r));
  const prevFormMap = new Map<string, string>();
  for (const f of mergeForms(GDCR_FORMS, prevPack?.forms)) prevFormMap.set(f.id, JSON.stringify(f));

  let newAmendments = 0;
  let updatedAmendments = 0;
  for (const a of incoming.amendments ?? []) {
    const prev = prevAmMap.get(a.id);
    if (!prev) newAmendments++;
    else if (prev !== JSON.stringify(a)) updatedAmendments++;
  }

  let newRegulations = 0;
  let updatedRegulations = 0;
  for (const r of incoming.regulations ?? []) {
    const prev = prevRegMap.get(r.id);
    if (!prev) newRegulations++;
    else if (prev !== JSON.stringify(r)) updatedRegulations++;
  }

  let newForms = 0;
  let updatedForms = 0;
  for (const f of incoming.forms ?? []) {
    const prev = prevFormMap.get(f.id);
    if (!prev) newForms++;
    else if (prev !== JSON.stringify(f)) updatedForms++;
  }

  return {
    newAmendments,
    updatedAmendments,
    newRegulations,
    updatedRegulations,
    newForms,
    updatedForms,
  };
}

export async function fetchAndApplyOnlineUpdate(
  feedUrl: string,
  prevPack: GdcrUpdatePack | null
): Promise<GdcrUpdateCheckResult> {
  const target = (feedUrl || DEFAULT_UPDATE_FEED_URL).trim();
  const isRemote = /^https?:\/\//i.test(target);
  const sep = target.includes('?') ? '&' : '?';
  const cacheBustedUrl = `${target}${sep}t=${Date.now()}`;

  if (isRemote && !isSafeHttpUrl(target)) {
    throw new Error('Only HTTPS/HTTP feed URLs are allowed.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(cacheBustedUrl, {
      cache: 'no-store',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Update server returned HTTP ${res.status}.`);
    }
    const raw = (await res.json()) as unknown;
    const pack = validateUpdatePack(raw);
    const counts = diffCounts(pack, prevPack);
    const checkedAt = new Date().toISOString();

    const totalChanges =
      counts.newAmendments +
      counts.updatedAmendments +
      counts.newRegulations +
      counts.updatedRegulations +
      counts.newForms +
      counts.updatedForms;

    const upToDate = totalChanges === 0 && (prevPack?.feedVersion ?? BUILT_IN_VERSION) === pack.feedVersion;

    // Preserve previous additions if incoming feed is empty? No — feed is authoritative snapshot.
    saveOnlineUpdateState({ pack, lastCheckedAt: checkedAt, sourceUrl: target });

    return {
      ok: true,
      upToDate,
      feedVersion: pack.feedVersion,
      lastUpdated: pack.lastUpdated,
      ...counts,
      pack,
      checkedAt,
    };
  } finally {
    clearTimeout(timer);
  }
}

export function importLocalUpdatePack(
  jsonText: string,
  prevPack: GdcrUpdatePack | null
): GdcrUpdateCheckResult {
  const raw = JSON.parse(jsonText) as unknown;
  const pack = validateUpdatePack(raw);
  const counts = diffCounts(pack, prevPack);
  const checkedAt = new Date().toISOString();

  saveOnlineUpdateState({ pack, lastCheckedAt: checkedAt, sourceUrl: 'local-file' });

  const totalChanges =
    counts.newAmendments +
    counts.updatedAmendments +
    counts.newRegulations +
    counts.updatedRegulations +
    counts.newForms +
    counts.updatedForms;

  return {
    ok: true,
    upToDate: totalChanges === 0,
    feedVersion: pack.feedVersion,
    lastUpdated: pack.lastUpdated,
    ...counts,
    pack,
    checkedAt,
  };
}

export function buildSampleUpdatePackJson(): string {
  const sample: GdcrUpdatePack = {
    schemaVersion: 1,
    feedVersion: '2027.01.01',
    lastUpdated: '2027-01-01',
    sourceNote: {
      en: 'Example CGDCR update pack template. Replace with verified official Gujarat gazette amendments before importing.',
      gu: 'ઉદાહરણ CGDCR અપડેટ પેક ટેમ્પલેટ. આયાત કરતાં પહેલાં ચકાસેલ સત્તાવાર જાહેરનામું ઉમેરો.',
    },
    amendments: [
      {
        id: 'am-example-2027-01',
        date: '01 Jan 2027',
        sortOrder: 20,
        notificationNo: 'SAMPLE-DRAFT-01',
        title: {
          en: 'Sample New Amendment Entry (Replace With Official Notification)',
          gu: 'નમૂના નવો સુધારો (સત્તાવાર જાહેરનામું ઉમેરો)',
        },
        summary: {
          en: 'Add concise summary of the new CGDCR modification, applicability, and effective date.',
          gu: 'નવા CGDCR સુધારાનો સારાંશ, લાગુતા અને અમલ તારીખ અહીં ઉમેરો.',
        },
        impactAreas: ['Planning'],
        status: 'proposed',
        highlight: true,
        citation: 'Verify Official Gazette',
      },
    ],
    regulations: [],
    forms: [],
  };
  return JSON.stringify(sample, null, 2);
}
