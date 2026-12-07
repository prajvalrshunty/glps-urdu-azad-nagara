export interface School {
  id: number;
  nameEn: string;
  nameUr: string;
  nameKn: string;
  shortName: string;
  diseCode: string;
  block: string;
  constituency: string;
  city: string;
  state: string;
  country: string;
  ward: string;
  type: string;
  medium: string;
  buildingOwnership: string;
  headMaster: string;
  headMasterPhone: string | null;
  surveyDate: string;
  landAreaAcres: number | null;
  taglineEn: string | null;
  taglineUr: string | null;
  taglineKn: string | null;
  addressEn: string | null;
  addressUr: string | null;
  addressKn: string | null;
  mapLat: number | null;
  mapLng: number | null;
  logoUrl: string | null;
}

export interface PublicSettings {
  showHmPhone: boolean;
  contactEmail: string | null;
  facebookUrl: string | null;
  youtubeUrl: string | null;
  retentionMonths: number;
}

export interface Stats {
  id: number;
  version: number;
  boys: number;
  girls: number;
  total: number;
  sc: number;
  st: number;
  obc: number;
  minority: number;
  cwsn: number;
  teachers: number;
  sanctionedPosts: number;
  vacantPosts: number;
  contractGuestTeachers: number;
  classroomsTotal: number;
  classroomsGood: number;
  minorRepair: number;
  majorRepair: number;
  additionalRoomsRequired: number;
  compoundWall: string;
  playground: boolean;
  playgroundCondition: string;
  boysToiletUnits: number;
  girlsToiletUnits: number;
  boysToiletCondition: string;
  girlsToiletCondition: string;
  separateStaffToilet: boolean;
  handwashFacility: boolean;
  drinkingWaterSource: string;
  regularAvailability: boolean;
  purifierFilter: boolean;
  electricityConnection: boolean;
  electricityFunctional: boolean;
  solar: boolean;
  computersAvailable: number;
  computersFunctional: number;
  internet: boolean;
  smartClassroom: boolean;
  projectorTv: boolean;
  library: boolean;
  books: number;
  midDayMeal: boolean;
  kitchenShed: boolean;
  cookAvailable: boolean;
  sportsEquipment: boolean;
  indoorGames: boolean;
  groundCondition: string;
  firstAidKit: boolean;
  healthCheckDone: boolean;
  vidyagamaBridgeCourse: boolean;
  samagraShikshaFundsReceived: boolean;
  ladFundWorksDone: boolean;
  pendingGrantScheme: string | null;
  updatedAt: string;
}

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

export interface Notice {
  id: number;
  slug: string;
  category: 'CIRCULAR' | 'EXAM' | 'HOLIDAY' | 'EVENT' | 'GENERAL';
  status: 'DRAFT' | 'PUBLISHED';
  isPinned: boolean;
  publishedAt: string | null;
  titleEn: string;
  titleUr: string | null;
  titleKn: string | null;
  bodyEn: string;
  bodyUr: string | null;
  bodyKn: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolEvent {
  id: number;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  titleEn: string;
  titleUr: string | null;
  titleKn: string | null;
  descriptionEn: string;
  descriptionUr: string | null;
  descriptionKn: string | null;
  locationEn: string | null;
  locationUr: string | null;
  locationKn: string | null;
  startDate: string;
  endDate: string | null;
  allDay: boolean;
}

export interface GalleryImage {
  id: number;
  albumId: number;
  url: string;
  thumbnailUrl: string | null;
  captionEn: string | null;
  captionUr: string | null;
  captionKn: string | null;
  altText: string;
  consentConfirmed: boolean;
}

export interface GalleryAlbum {
  id: number;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  titleEn: string;
  titleUr: string | null;
  titleKn: string | null;
  descriptionEn: string | null;
  descriptionUr: string | null;
  descriptionKn: string | null;
  eventDate: string | null;
  images: GalleryImage[];
}

export interface StaffMember {
  id: number;
  status: 'DRAFT' | 'PUBLISHED';
  nameEn: string;
  nameUr: string | null;
  nameKn: string | null;
  roleEn: string;
  roleUr: string | null;
  roleKn: string | null;
  subjectEn: string | null;
  subjectUr: string | null;
  subjectKn: string | null;
  qualificationEn: string | null;
  qualificationUr: string | null;
  qualificationKn: string | null;
  photoUrl: string | null;
  isHeadMaster: boolean;
  sortOrder: number;
}

export interface Programme {
  id: number;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  titleEn: string;
  titleUr: string | null;
  titleKn: string | null;
  summaryEn: string;
  summaryUr: string | null;
  summaryKn: string | null;
  detailsEn: string;
  detailsUr: string | null;
  detailsKn: string | null;
  iconName: string;
  sortOrder: number;
}

export interface PageContent {
  id: number;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED';
  titleEn: string;
  titleUr: string | null;
  titleKn: string | null;
  contentEn: string;
  contentUr: string | null;
  contentKn: string | null;
  isPlaceholder: boolean;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'EDITOR';
  mustChangePassword: boolean;
  isActive?: boolean;
  lastLoginAt?: string | null;
}

export interface DataCheckWarning {
  code: string;
  severity: 'warning' | 'info';
  message: string;
  field: string;
}

export interface InternalNote {
  id: number;
  majorIssueObserved: string;
  immediateActionRequired: boolean;
  priorityLevel: string;
  remarks: string | null;
  surveyorName: string;
  surveyorDesignation: string;
  status: 'OPEN' | 'RESOLVED';
  resolvedAt: string | null;
  resolvedByEmail: string | null;
  resolutionNote: string | null;
  createdAt: string;
}
