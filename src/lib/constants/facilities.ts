// ============================================================
// src/lib/constants/facilities.ts
// 3-Facility Healthcare Network topology & inter-facility distances
// ============================================================
import type { Facility } from '@/types';

export const DEFAULT_FACILITIES: Facility[] = [
  {
    facilityId: 'FAC-A',
    name: 'Facility A (Metro General)',
    shortCode: 'A',
    region: 'Central District',
    coldChainCapable: true,
    coordinates: { x: 95, y: 120 },
    distancesKm: { 'FAC-A': 0, 'FAC-B': 18, 'FAC-C': 32 },
  },
  {
    facilityId: 'FAC-B',
    name: 'Facility B (North Clinic)',
    shortCode: 'B',
    region: 'Northern Sector',
    coldChainCapable: true,
    coordinates: { x: 255, y: 55 },
    distancesKm: { 'FAC-A': 18, 'FAC-B': 0, 'FAC-C': 24 },
  },
  {
    facilityId: 'FAC-C',
    name: 'Facility C (Eastside Trauma)',
    shortCode: 'C',
    region: 'Eastern Corridor',
    coldChainCapable: true,
    coordinates: { x: 395, y: 145 },
    distancesKm: { 'FAC-A': 32, 'FAC-B': 24, 'FAC-C': 0 },
  },
];
