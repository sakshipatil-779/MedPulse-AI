// ============================================================
// src/lib/compute/redistributionEngine.ts
// Smart Resource Redistribution: matches expiring/surplus stock to deficits
// Pure deterministic compute enforcing safety buffers, expiry & cold-chain
// ============================================================
import {
  RiskLevel,
  type Facility,
  type InventoryRecord,
  type MedicineSpec,
  type TransferProposal,
} from '@/types';
import { roundToOneDecimal } from './asserts';
import { computeProjectedWastage } from './expiryEngine';
import { classifyStockoutRisk } from './stockoutEngine';

const AVG_TRANSPORT_KM_PER_HOUR = 45;
const MAX_TRANSFER_DISTANCE_KM = 150;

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
      const safetyFloor = Math.ceil(record.dailyConsumption * med.safetyBufferDays);
      const availableSurplus = Math.max(0, record.stockUnits - safetyFloor);
      if (availableSurplus <= 0) return [];
      const wastageAtRisk = computeProjectedWastage(record.stockUnits, record.dailyConsumption, record.daysUntilExpiry);
      return [{ record, facility, availableSurplus, wastageAtRisk }];
    })
    .sort((a, b) => b.wastageAtRisk - a.wastageAtRisk || b.availableSurplus - a.availableSurplus);
}

function createProposal(
  donor: DonorState,
  recipient: InventoryRecord,
  toFacility: Facility,
  med: MedicineSpec,
  transferUnits: number
): TransferProposal {
  const distanceKm = donor.facility.distancesKm[toFacility.facilityId] ?? 25;
  const transitHours = roundToOneDecimal(distanceKm / AVG_TRANSPORT_KM_PER_HOUR + 0.5);
  const daysBefore = roundToOneDecimal(recipient.stockUnits / recipient.dailyConsumption);
  const daysAfter = roundToOneDecimal((recipient.stockUnits + transferUnits) / recipient.dailyConsumption);
  const expirySaved = Math.min(transferUnits, donor.wastageAtRisk);
  return {
    proposalId: `TX-${med.medicineId}-${donor.facility.shortCode}-${toFacility.shortCode}`,
    medicineId: med.medicineId,
    medicineName: med.name,
    fromFacilityId: donor.facility.facilityId,
    fromFacilityName: donor.facility.name,
    toFacilityId: toFacility.facilityId,
    toFacilityName: toFacility.name,
    transferUnits,
    distanceKm,
    estimatedTransitHours: transitHours,
    coldChainVerified: !med.requiresColdChain || (donor.facility.coldChainCapable && toFacility.coldChainCapable),
    expiryUnitsSaved: expirySaved,
    recipientDaysBefore: daysBefore,
    recipientDaysAfter: daysAfter,
    urgency: classifyStockoutRisk(daysBefore),
    rationale: buildRationale(donor.facility.name, toFacility.name, med.name, daysBefore, expirySaved),
    status: 'pending',
  };
}

function buildRationale(fromName: string, toName: string, medName: string, daysBefore: number, expirySaved: number): string {
  const expiryClause = expirySaved > 0 ? ` and prevents ${expirySaved} units from expiring unused` : '';
  return `${toName} faces ${medName} stockout in ${daysBefore}d. Transferring surplus from ${fromName} restores safe buffer${expiryClause}.`;
}

function allocateFromDonors(
  recipient: InventoryRecord,
  toFac: Facility,
  med: MedicineSpec,
  donors: DonorState[]
): TransferProposal[] {
  const proposals: TransferProposal[] = [];
  let needed = Math.ceil(recipient.dailyConsumption * med.safetyBufferDays - recipient.stockUnits);
  for (const donor of donors) {
    if (needed <= 0 || donor.availableSurplus <= 0 || donor.facility.facilityId === toFac.facilityId) continue;
    const dist = donor.facility.distancesKm[toFac.facilityId] ?? 999;
    if (dist > MAX_TRANSFER_DISTANCE_KM || donor.record.daysUntilExpiry <= 2) continue;
    if (med.requiresColdChain && (!donor.facility.coldChainCapable || !toFac.coldChainCapable)) continue;
    const qty = Math.min(needed, donor.availableSurplus);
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
  facMap: Map<string, Facility>
): TransferProposal[] {
  const donors = buildDonors(medRecords, facMap, med);
  const deficits = medRecords
    .filter((r) => r.stockUnits / r.dailyConsumption < med.safetyBufferDays)
    .sort((a, b) => a.stockUnits / a.dailyConsumption - b.stockUnits / b.dailyConsumption);
  return deficits.flatMap((recipient) => {
    const toFac = facMap.get(recipient.facilityId);
    return toFac ? allocateFromDonors(recipient, toFac, med, donors) : [];
  });
}

export function generateRedistributionProposals(
  records: InventoryRecord[],
  facilities: Facility[],
  medicines: MedicineSpec[]
): TransferProposal[] {
  const facMap = new Map(facilities.map((f) => [f.facilityId, f]));
  const all = medicines.flatMap((med) =>
    matchMedicineTransfers(med, records.filter((r) => r.medicineId === med.medicineId), facMap)
  );
  const rank: Record<RiskLevel, number> = { critical: 0, high: 1, moderate: 2, healthy: 3 };
  return all.sort((a, b) => rank[a.urgency] - rank[b.urgency] || b.expiryUnitsSaved - a.expiryUnitsSaved);
}
