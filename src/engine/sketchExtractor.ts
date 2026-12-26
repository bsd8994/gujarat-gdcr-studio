import type { BuildingType, ExtractedSketchResult, ZoneCode } from '../types/gdcr';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

const VALID_ZONES = new Set<ZoneCode>([
  'R1', 'R2', 'R3', 'C1', 'C2', 'C4', 'TOZ', 'GM', 'CW', 'I1', 'I2',
]);
const VALID_TYPES = new Set<BuildingType>([
  'bungalow', 'apartment', 'commercial', 'mixed', 'institutional', 'hospital', 'industrial',
]);

export function parseGeminiExtractionJson(
  rawText: string,
  modelUsed: string
): ExtractedSketchResult {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  const num = (k: string): number | undefined => {
    const v = parsed[k];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) return Math.round(v * 100) / 100;
    if (typeof v === 'string') {
      const n = Number(v.replace(/,/g, '').trim());
      if (Number.isFinite(n) && n > 0) return Math.round(n * 100) / 100;
    }
    return undefined;
  };

  const zoneRaw = typeof parsed.zoneHint === 'string' ? parsed.zoneHint.toUpperCase().trim() : '';
  const typeRaw = typeof parsed.buildingTypeHint === 'string' ? parsed.buildingTypeHint.toLowerCase().trim() : '';

  const confRaw =
    parsed.fieldConfidence && typeof parsed.fieldConfidence === 'object'
      ? (parsed.fieldConfidence as Record<string, unknown>)
      : {};
  const fieldConfidence: Record<string, 'high' | 'medium' | 'low'> = {};
  for (const [k, v] of Object.entries(confRaw)) {
    if (v === 'high' || v === 'medium' || v === 'low') {
      fieldConfidence[k] = v;
    }
  }

  return {
    widthM: num('widthM'),
    depthM: num('depthM'),
    areaSqm: num('areaSqm'),
    roadWidthM: num('roadWidthM'),
    secondaryRoadWidthM: num('secondaryRoadWidthM'),
    cornerPlot: typeof parsed.cornerPlot === 'boolean' ? parsed.cornerPlot : undefined,
    zoneHint: VALID_ZONES.has(zoneRaw as ZoneCode) ? (zoneRaw as ZoneCode) : undefined,
    buildingTypeHint: VALID_TYPES.has(typeRaw as BuildingType)
      ? (typeRaw as BuildingType)
      : undefined,
    detectedLabels: Array.isArray(parsed.detectedLabels)
      ? parsed.detectedLabels.map((s) => String(s)).slice(0, 20)
      : [],
    fieldConfidence,
    extractionNotes:
      typeof parsed.extractionNotes === 'string'
        ? parsed.extractionNotes
        : 'Review every extracted value carefully against the original sketch before applying.',
    modelUsed,
  };
}

/**
 * Optional client-side Gemini Vision extraction of plot measurements from an uploaded sketch/photo.
 * Requires the user's own API key (kept in sessionStorage only). Always requires human confirmation.
 */
export async function extractPlotFromSketchImage(
  dataUrl: string,
  apiKey: string,
  model: string = DEFAULT_GEMINI_MODEL
): Promise<ExtractedSketchResult> {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('No Gemini API key configured. Open AI Settings to add your key, or use the manual calibrator below.');
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Unsupported image format for AI extraction. Upload PNG, JPG, or WebP (PDF pages are converted automatically).');
  }

  const mimeType = match[1];
  const base64Data = match[2];

  const prompt = `You are an expert Gujarat town-planning & architectural drawing reader.
Extract plot measurements from this land sketch / TP drawing / site plan.
Convert feet to meters (1 ft = 0.3048 m), sq ft to sq m (÷ 10.7639), and sq yd / var to sq m (÷ 1.19599).
Return STRICT JSON ONLY (no markdown) matching this exact schema:
{
  "widthM": number | null,
  "depthM": number | null,
  "areaSqm": number | null,
  "roadWidthM": number | null,
  "secondaryRoadWidthM": number | null,
  "cornerPlot": boolean | null,
  "zoneHint": "R1"|"R2"|"R3"|"C1"|"C2"|"C4"|"TOZ"|"GM"|"CW"|"I1"|"I2"|null,
  "buildingTypeHint": "bungalow"|"apartment"|"commercial"|"mixed"|"institutional"|"hospital"|"industrial"|null,
  "detectedLabels": string[],
  "fieldConfidence": { "widthM": "high"|"medium"|"low", "depthM": "high"|"medium"|"low", "areaSqm": "high"|"medium"|"low", "roadWidthM": "high"|"medium"|"low" },
  "extractionNotes": string
}
If a dimension is unclear or missing, return null rather than guessing.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model.trim() || DEFAULT_GEMINI_MODEL
  )}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Data } },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini API request failed (${res.status}). ${errText.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response. Try a clearer image or use the manual calibrator.');
  }

  return parseGeminiExtractionJson(text, model.trim() || DEFAULT_GEMINI_MODEL);
}
