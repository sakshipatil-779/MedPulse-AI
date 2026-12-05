// ============================================================
// src/lib/compute/redistributionEngine.ts
// Smart Resource Redistribution: expiry-capped & transport-constrained matching
// ============================================================
import {
  RiskLevel,
  type Facility,
  type InventoryRecord,
  type MedicineSpec,
  type TransferProposal,
  type TransportConstraints,
} from '@/types';
import { roundToOneDecimal } from './asserts';
import { computeProjectedWastage } from './expiryEngine';
import { classifyStockoutRisk } from './stockoutEngine';

export const DEFAULT_TRANSPORT_CONSTRAINTS: TransportConstraints = {
  maxDistanceKm: 150,
  maxTransitHours: 6,
  coldChainFleetAvailable: true,
};

const AVG_SPEED_KMH = 45;

interface DonorState {
  record: InventoryRecord;
  facility: Facility;
  availableSurplus: number;
  wastageAtRisk: number;
}

function buildDonors(records: InventoryRecord[], facMap: Map<string, Facility>, med: MedicineSpec): DonorState[] {
  return records
    .flatMap((record) => {
      const facility = facMap.get(record.facilityId);
      if (!facility) return [];
      const availableSurplus = Math.max(0, record.stockUnits - Math.ceil(record.dailyConsumption * med.safetyBufferDays));
      if (availableSurplus <= 0) return [];
      const wastageAtRisk = computeProjectedWastage(record.stockUnits, record.dailyConsumption, record.daysUntilExpiry);
      return [{ record, facility, availableSurplus, wastageAtRisk }];
    })
    .sort((a, b) => b.wastageAtRisk - a.wastageAtRisk || b.availableSurplus - a.availableSurplus);
}

function computeTransitHours(distanceKm: number): number {
  return roundToOneDecimal(distanceKm / AVG_SPEED_KMH + 0.5);
}

function isTransferEligible(
  donor: DonorState,
  toFac: Facility,
  med: MedicineSpec,
  constraints: TransportConstraints
): boolean {
  if (donor.facility.facilityId === toFac.facilityId) return false;
  const dist = donor.facility.distancesKm[toFac.facilityId] ?? 999;
  const transitHours = computeTransitHours(dist);
  if (dist > constraints.maxDistanceKm || transitHours > constraints.maxTransitHours) return false;
  if (donor.record.daysUntilExpiry <= Math.ceil(transitHours / 24) + 1) return false;
  if (!med.requiresColdChain) return true;
  return constraints.coldChainFleetAvailable && donor.facility.coldChainCapable && toFac.coldChainCapable;
}

function createProposal(
  donor: DonorState,
  recipient: InventoryRecord,
  toFac: Facility,
  med: MedicineSpec,
  transferUnits: number
): TransferProposal {
  const distanceKm = donor.facility.distancesKm[toFac.facilityId] ?? 25;
  const daysBefore = roundToOneDecimal(recipient.stockUnits / recipient.dailyConsumption);
  const daysAfter = roundToOneDecimal((recipient.stockUnits + transferUnits) / recipient.dailyConsumption);
  const expirySaved = Math.min(transferUnits, donor.wastageAtRisk);
  return {
    proposalId: `TX-${med.medicineId}-${donor.facility.shortCode}-${toFac.shortCode}`,
    medicineId: med.medicineId, medicineName: med.name,
    fromFacilityId: donor.facility.facilityId, fromFacilityName: donor.facility.name,
    toFacilityId: toFac.facilityId, toFacilityName: toFac.name, transferUnits, distanceKm,
    estimatedTransitHours: computeTransitHours(distanceKm),
    donorBatchExpiryDays: donor.record.daysUntilExpiry,
    coldChainVerified: !med.requiresColdChain || (donor.facility.coldChainCapable && toFac.coldChainCapable),
    expiryUnitsSaved: expirySaved, recipientDaysBefore: daysBefore, recipientDaysAfter: daysAfter,
    urgency: classifyStockoutRisk(daysBefore),
    rationale: `${toFac.name} faces ${med.name} stockout in ${daysBefore}d. Transferring ${transferUnits}u from ${donor.facility.name} (batch expires ${donor.record.daysUntilExpiry}d) restores safe supply${expirySaved > 0 ? ` and saves ${expirySaved}u from expiry` : ''}.`,
    status: 'pending',
  };
}

function allocateFromDonors(
  recipient: InventoryRecord,
  toFac: Facility,
  med: MedicineSpec,
  donors: DonorState[],
  constraints: TransportConstraints
): TransferProposal[] {
  const proposals: TransferProposal[] = [];
  let needed = Math.ceil(recipient.dailyConsumption * med.safetyBufferDays - recipient.stockUnits);
  for (const donor of donors) {
    if (needed <= 0 || donor.availableSurplus <= 0) continue;
    if (!isTransferEligible(donor, toFac, med, constraints)) continue;
    const recipientConsumableLimit = Math.max(1, Math.floor(recipient.dailyConsumption * donor.record.daysUntilExpiry));
    const qty = Math.min(needed, donor.availableSurplus, recipientConsumableLimit);
    if (qty <= 0) continue;
    proposals.push(createProposal(donor, recipient, toFac, med, qty));
    donor.availableSurplus -= qty;
    donor.wastageAtRisk = Math.max(0, donor.wastageAtRisk - qty);
    needed -= qty;
  }
  return proposals;
}

function matchMedicineTransfers(
  med: MedicineSpec,
  medRecords: InventoryRecord[],
  facMap: Map<string, Facility>,
  constraints: TransportConstraints
): TransferProposal[] {
  const donors = buildDonors(medRecords, facMap, med);
  const deficits = medRecords
    .filter((r) => r.stockUnits / r.dailyConsumption < med.safetyBufferDays)
    .sort((a, b) => a.stockUnits / a.dailyConsumption - b.stockUnits / b.dailyConsumption);
  return deficits.flatMap((rec) => {
    const toFac = facMap.get(rec.facilityId);
    return toFac ? allocateFromDonors(rec, toFac, med, donors, constraints) : [];
  });
}

/** Generates prioritized, constraint-verified transfer proposals across all facilities. */
export function generateRedistributionProposals(
  records: InventoryRecord[],
  facilities: Facility[],
  medicines: MedicineSpec[],
  constraints: TransportConstraints = DEFAULT_TRANSPORT_CONSTRAINTS
): TransferProposal[] {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f]));
  const all = medicines.flatMap((med) =>
    matchMedicineTransfers(med, records.filter((r) => r.medicineId === med.medicineId), facMap, constraints)
  );
  const rank: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, healthy: 3 };
  return all.sort((a, b) => rank[a.urgency] - rank[b.urgency] || b.expiryUnitsSaved - a.expiryUnitsSaved);
}
