import type { FacilityType } from '@/types/health';

export const FACILITY_TYPE_ORDER: FacilityType[] = [
  'hospital',
  'clinic',
  'pharmacy',
  'doctors',
  'dentist',
  'laboratory',
  'healthcare',
];

export const FACILITY_TYPE_COLORS: Record<FacilityType, string> = {
  hospital: '#dc2626',
  clinic: '#2563eb',
  pharmacy: '#16a34a',
  doctors: '#9333ea',
  dentist: '#0891b2',
  laboratory: '#ea580c',
  healthcare: '#64748b',
};

export const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  hospital: 'Hospital',
  clinic: 'Clinic',
  pharmacy: 'Pharmacy',
  doctors: 'Doctors',
  dentist: 'Dentist',
  laboratory: 'Laboratory',
  healthcare: 'Other healthcare',
};

export function facilityColor(type: string | undefined): string {
  return FACILITY_TYPE_COLORS[type as FacilityType] ?? FACILITY_TYPE_COLORS.healthcare;
}
