/** Types mirroring the normalized dataset produced by scripts/normalize_data.py. */

export type CategorySlug =
  | 'agricultural'
  | 'handicraft'
  | 'food-stuff'
  | 'manufactured'
  | 'natural'
  | 'other';

export type Scope = 'single-state' | 'multi-state';

export interface GiSource {
  title: string;
  snapshotDate: string;
  page: number;
}

export interface GiDataQuality {
  requiresReview: boolean;
  notes: string[];
  correctedFields: string[];
}

export interface GiItem {
  id: string;
  serialNumber: string;
  slug: string;
  name: string;
  nameRaw: string;
  applicationNumberRaw: string;
  applicationNumbers: string[];
  statusRaw: string;
  status: string;
  filingDateRaw: string;
  filingDates: string[];
  primaryFilingDate: string | null;
  categoryRaw: string;
  category: CategorySlug;
  stateRaw: string;
  states: string[];
  scope: Scope;
  isLogoRegistration: boolean;
  possibleBaseEntrySlug: string | null;
  source: GiSource;
  dataQuality: GiDataQuality;
  enrichment: { status: string };
}

export interface RegistryFile {
  source: { title: string; snapshotDate: string; rowCount: number };
  correctionsApplied?: number;
  items: GiItem[];
}

export interface StateStat {
  name: string;
  slug: string;
  isUnionTerritory: boolean;
  count: number;
  multiStateCount: number;
  categories: Record<string, number>;
  minFilingYear: number | null;
  maxFilingYear: number | null;
}

export interface CategoryStat {
  slug: string;
  label: string;
  count: number;
  statesRepresented: number;
}

export interface StatsFile {
  snapshotDate: string;
  sourceTitle: string;
  totalItems: number;
  totalStates: number;
  totalUnionTerritories: number;
  totalCategories: number;
  multiStateItems: number;
  logoRegistrations: number;
  itemsRequiringReview: number;
  earliestFilingYear: number | null;
  latestFilingYear: number | null;
  filingYearHistogram: Record<string, number>;
  categories: CategoryStat[];
  states: StateStat[];
  countingRule: string;
}
