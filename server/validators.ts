// ============================================================
// server/validators.ts
// Boundary type guards, numeric bounds & safe control-char sanitizer
// Per SECURITY.md: zero untrusted req.body, no literal control regex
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

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const controlCharPattern = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + ']', 'g');
  return raw.replace(controlCharPattern, '').trim().slice(0, maxLen);
}

function validateItem(raw: unknown): raw is ValidatedInventoryItem {
  if (typeof raw !== 'object' || raw === null) return false;
  const o = raw as Record<string, unknown>;
  if (typeof o.facilityName !== 'string' || o.facilityName.length === 0 || o.facilityName.length > 80) return false;
  if (typeof o.medicineName !== 'string' || o.medicineName.length === 0 || o.medicineName.length > 80) return false;
  if (!isFiniteNumber(o.stockUnits) || o.stockUnits < 0 || o.stockUnits > 100000) return false;
  if (!isFiniteNumber(o.dailyConsumption) || o.dailyConsumption <= 0 || o.dailyConsumption > 10000) return false;
  if (!isFiniteNumber(o.daysUntilStockout) || o.daysUntilStockout < 0 || o.daysUntilStockout > 10000) return false;
  if (!isFiniteNumber(o.daysUntilExpiry) || o.daysUntilExpiry < 0 || o.daysUntilExpiry > 3650) return false;
  if (!isFiniteNumber(o.projectedWastageUnits) || o.projectedWastageUnits < 0 || o.projectedWastageUnits > 100000) {
    return false;
  }
  return true;
}

function validateProposal(raw: unknown): raw is ValidatedProposalSummary {
  if (typeof raw !== 'object' || raw === null) return false;
  const o = raw as Record<string, unknown>;
  if (typeof o.fromFacilityName !== 'string' || typeof o.toFacilityName !== 'string') return false;
  if (typeof o.medicineName !== 'string') return false;
  if (!isFiniteNumber(o.transferUnits) || o.transferUnits <= 0 || o.transferUnits > 100000) return false;
  if (!isFiniteNumber(o.expiryUnitsSaved) || o.expiryUnitsSaved < 0 || o.expiryUnitsSaved > 100000) return false;
  return true;
}

export function validateSupplyRequest(body: unknown): ValidatedSupplyRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const obj = body as Record<string, unknown>;
  const language = typeof obj.language === 'string' && ALLOWED_LANGUAGES.has(obj.language) ? obj.language : 'en';
  if (!Array.isArray(obj.items) || obj.items.length === 0 || obj.items.length > 30) return null;
  if (!obj.items.every(validateItem)) return null;
  const proposalsRaw = Array.isArray(obj.proposals) ? obj.proposals : [];
  if (proposalsRaw.length > 20 || !proposalsRaw.every(validateProposal)) return null;
  return {
    language,
    focusQuestion: sanitizeText(obj.focusQuestion, 300),
    items: obj.items.map((item) => ({
      ...item,
      facilityName: sanitizeText(item.facilityName, 80),
      medicineName: sanitizeText(item.medicineName, 80),
    })),
    proposals: proposalsRaw.map((p) => ({
      ...p,
      fromFacilityName: sanitizeText(p.fromFacilityName, 80),
      toFacilityName: sanitizeText(p.toFacilityName, 80),
      medicineName: sanitizeText(p.medicineName, 80),
    })),
  };
}
