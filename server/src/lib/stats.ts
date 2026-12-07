import type { School, Stats } from '@prisma/client';

export interface DerivedMetrics {
  studentTeacherRatio: number;
  studentTeacherRatioFormatted: string;
  girlsSharePercent: number;
  boysSharePercent: number;
  computersFunctionalPercent: number;
  classroomsGoodPercent: number;
  unaccountedClassrooms: number;
  landAreaRecorded: boolean;
}

export interface DataCheckWarning {
  code: string;
  severity: 'warning' | 'info';
  message: string;
  field: string;
}

export function computeDerivedMetrics(stats: Stats, school?: School | null): DerivedMetrics {
  const ratio = stats.teachers > 0 ? Number((stats.total / stats.teachers).toFixed(1)) : 0;
  const girlsShare =
    stats.total > 0 ? Number(((stats.girls / stats.total) * 100).toFixed(1)) : 0;
  const boysShare =
    stats.total > 0 ? Number(((stats.boys / stats.total) * 100).toFixed(1)) : 0;
  const compPct =
    stats.computersAvailable > 0
      ? Number(((stats.computersFunctional / stats.computersAvailable) * 100).toFixed(1))
      : 0;
  const roomsGoodPct =
    stats.classroomsTotal > 0
      ? Number(((stats.classroomsGood / stats.classroomsTotal) * 100).toFixed(1))
      : 0;
  const unaccounted =
    stats.classroomsTotal - (stats.classroomsGood + stats.minorRepair + stats.majorRepair);

  return {
    studentTeacherRatio: ratio,
    studentTeacherRatioFormatted: stats.teachers > 0 ? `${ratio}:1` : 'N/A',
    girlsSharePercent: girlsShare,
    boysSharePercent: boysShare,
    computersFunctionalPercent: compPct,
    classroomsGoodPercent: roomsGoodPct,
    unaccountedClassrooms: unaccounted,
    landAreaRecorded: school?.landAreaAcres != null,
  };
}

export function computeDataCheckWarnings(stats: Stats, school: School): DataCheckWarning[] {
  const warnings: DataCheckWarning[] = [];

  if (school.landAreaAcres == null) {
    warnings.push({
      code: 'LAND_AREA_MISSING',
      severity: 'info',
      field: 'landAreaAcres',
      message:
        'Land area was recorded as "NO" in the 2025-26 survey sheet and is stored as "Not recorded". Update in School Profile once verified.',
    });
  }

  const unaccounted =
    stats.classroomsTotal - (stats.classroomsGood + stats.minorRepair + stats.majorRepair);
  if (unaccounted !== 0) {
    warnings.push({
      code: 'CLASSROOM_COUNT_MISMATCH',
      severity: 'warning',
      field: 'classroomsTotal',
      message: `${stats.classroomsTotal} total classrooms vs ${stats.classroomsGood} good + ${stats.minorRepair} minor repair + ${stats.majorRepair} major repair leaves ${unaccounted} classroom(s) unaccounted for.`,
    });
  }

  if (stats.boys + stats.girls !== stats.total) {
    warnings.push({
      code: 'ENROLMENT_SUM_MISMATCH',
      severity: 'warning',
      field: 'total',
      message: `Boys (${stats.boys}) + Girls (${stats.girls}) does not equal Total (${stats.total}).`,
    });
  }

  if (stats.teachers + stats.vacantPosts !== stats.sanctionedPosts) {
    warnings.push({
      code: 'STAFF_SUM_MISMATCH',
      severity: 'warning',
      field: 'sanctionedPosts',
      message: `Teachers (${stats.teachers}) + Vacant (${stats.vacantPosts}) does not equal Sanctioned Posts (${stats.sanctionedPosts}).`,
    });
  }

  if (school.mapLat == null || school.mapLng == null) {
    warnings.push({
      code: 'MAP_COORDS_MISSING',
      severity: 'info',
      field: 'mapLat',
      message: 'School map latitude/longitude are not configured yet.',
    });
  }

  return warnings;
}
