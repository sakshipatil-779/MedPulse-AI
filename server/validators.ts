// ============================================================
// server/validators.ts
// Strict boundary type guards, numeric bounds & control-char sanitization
// ============================================================

export interface ValidatedInventoryItem {
  facilityName: string;
  medicineName: string;
  stockUnits: number;
  dailyConsumption: number;
  daysUntilStockout: number;
  daysUntilExpiry: number;
  projectedWastageUnits: number;
}

export interface ValidatedProposalSummary {
  fromFacilityName: string;
  toFacilityName: string;
  medicineName: string;
  transferUnits: number;
  expiryUnitsSaved: number;
}

export interface ValidatedSupplyRequest {
  language: string;
  focusQuestion: string;
  items: ValidatedInventoryItem[];
  proposals: ValidatedProposalSummary[];
}

const ALLOWED_LANGUAGES = new Set(['en', 'ar', 'es', 'fr', 'hi']);

/** Checks that a value is a finite number within inclusive bounds. */
export function isFiniteInRange(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
}

/** Strips ASCII control characters (0-31 and 127) and caps string length. */
export function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const low = String.fromCharCode(0) + '-' + String.fromCharCode(31);
  const del = String.fromCharCode(127);
  const pattern = new RegExp('[' + low + del + ']', 'g');
  return raw.replace(pattern, '').trim().slice(0, maxLen);
}

function isNonEmptyString(v: unknown, maxLen: number): v is string {
  return typeof v === 'string' && v.trim().length > 0 && v.length <= maxLen;
}

function validateItem(raw: unknown): raw is ValidatedInventoryItem {
  if (typeof raw !== 'object' || raw === null) return false;
  const o = raw as Record<string, unknown>;
  if (!isNonEmptyString(o.facilityName, 80) || !isNonEmptyString(o.medicineName, 80)) return false;
  if (!isFiniteInRange(o.stockUnits, 0, 100000) || !isFiniteInRange(o.dailyConsumption, 0.01, 10000)) return false;
  if (!isFiniteInRange(o.daysUntilStockout, 0, 10000) || !isFiniteInRange(o.daysUntilExpiry, 0, 3650)) return false;
  return isFiniteInRange(o.projectedWastageUnits, 0, 100000);
}

function validateProposal(raw: unknown): raw is ValidatedProposalSummary {
  if (typeof raw !== 'object' || raw === null) return false;
  const o = raw as Record<string, unknown>;
  if (!isNonEmptyString(o.fromFacilityName, 80) || !isNonEmptyString(o.toFacilityName, 80)) return false;
  if (!isNonEmptyString(o.medicineName, 80)) return false;
  return isFiniteInRange(o.transferUnits, 1, 100000) && isFiniteInRange(o.expiryUnitsSaved, 0, 100000);
}

function sanitizeValidatedPayload(
  language: string,
  focusQuestion: unknown,
  items: ValidatedInventoryItem[],
  proposals: ValidatedProposalSummary[]
): ValidatedSupplyRequest {
  return {
    language,
    focusQuestion: sanitizeText(focusQuestion, 300),
    items: items.map((i) => ({
      ...i,
      facilityName: sanitizeText(i.facilityName, 80),
      medicineName: sanitizeText(i.medicineName, 80),
    })),
    proposals: proposals.map((p) => ({
      ...p,
      fromFacilityName: sanitizeText(p.fromFacilityName, 80),
      toFacilityName: sanitizeText(p.toFacilityName, 80),
      medicineName: sanitizeText(p.medicineName, 80),
    })),
  };
}

/** Validates incoming /api/supply-insights payloads against strict schemas. */
export function validateSupplyRequest(body: unknown): ValidatedSupplyRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const obj = body as Record<string, unknown>;
  const language = obj.language === undefined ? 'en' : obj.language;
  if (typeof language !== 'string' || !ALLOWED_LANGUAGES.has(language)) return null;
  if (!Array.isArray(obj.items) || obj.items.length === 0 || obj.items.length > 30) return null;
  if (!obj.items.every(validateItem)) return null;
  const proposalsRaw = obj.proposals === undefined ? [] : obj.proposals;
  if (!Array.isArray(proposalsRaw) || proposalsRaw.length > 20 || !proposalsRaw.every(validateProposal)) return null;
  return sanitizeValidatedPayload(language, obj.focusQuestion, obj.items, proposalsRaw);
}
