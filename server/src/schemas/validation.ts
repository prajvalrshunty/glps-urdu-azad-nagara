import { z } from 'zod';

export const passwordPolicySchema = z
  .string()
  .min(12, 'Password must be at least 12 characters long.')
  .max(128, 'Password must be at most 128 characters.')
  .refine((val) => /[A-Z]/.test(val) && /[a-z]/.test(val) && /[0-9]/.test(val), {
    message: 'Password must include uppercase, lowercase, and numeric characters.',
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: passwordPolicySchema,
});

export const enquirySchema = z.object({
  parentName: z.string().trim().min(2, 'Parent name must be at least 2 characters.').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,15}$/, 'Please enter a valid 10-digit phone number.'),
  childName: z.string().trim().min(2, "Child's name must be at least 2 characters.").max(120),
  classSought: z.enum(['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'], {
    message: 'Please select a valid class (Class 1 to Class 5).',
  }),
  message: z.string().trim().max(1000).optional().default(''),
  website: z.string().max(0, 'Invalid submission.').optional().default(''), // honeypot
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,15}$/, 'Please enter a valid phone number.')
    .optional()
    .or(z.literal('')),
  email: z.string().trim().email('Invalid email address.').optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters.').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
  website: z.string().max(0, 'Invalid submission.').optional().default(''), // honeypot
});

export const schoolUpdateSchema = z.object({
  nameEn: z.string().trim().min(3).max(200),
  nameUr: z.string().trim().min(3).max(200),
  nameKn: z.string().trim().min(3).max(200),
  shortName: z.string().trim().min(2).max(100),
  headMaster: z.string().trim().min(2).max(120),
  headMasterPhone: z.string().trim().regex(/^[0-9+\-\s]{8,15}$/),
  landAreaAcres: z.number().nonnegative().max(1000).nullable(),
  taglineEn: z.string().trim().max(300).nullable().optional(),
  taglineUr: z.string().trim().max(300).nullable().optional(),
  taglineKn: z.string().trim().max(300).nullable().optional(),
  addressEn: z.string().trim().max(500).nullable().optional(),
  addressUr: z.string().trim().max(500).nullable().optional(),
  addressKn: z.string().trim().max(500).nullable().optional(),
  mapLat: z.number().min(-90).max(90).nullable().optional(),
  mapLng: z.number().min(-180).max(180).nullable().optional(),
  logoUrl: z.string().trim().max(500).nullable().optional(),
});

export const statsUpdateSchema = z
  .object({
    boys: z.number().int().min(0),
    girls: z.number().int().min(0),
    total: z.number().int().min(0),
    sc: z.number().int().min(0),
    st: z.number().int().min(0),
    obc: z.number().int().min(0),
    minority: z.number().int().min(0),
    cwsn: z.number().int().min(0),
    teachers: z.number().int().min(0),
    sanctionedPosts: z.number().int().min(0),
    vacantPosts: z.number().int().min(0),
    contractGuestTeachers: z.number().int().min(0),
    classroomsTotal: z.number().int().min(0),
    classroomsGood: z.number().int().min(0),
    minorRepair: z.number().int().min(0),
    majorRepair: z.number().int().min(0),
    additionalRoomsRequired: z.number().int().min(0),
    compoundWall: z.enum(['None', 'Partial', 'Full']),
    playground: z.boolean(),
    playgroundCondition: z.string().trim().min(1).max(60),
    boysToiletUnits: z.number().int().min(0),
    girlsToiletUnits: z.number().int().min(0),
    boysToiletCondition: z.string().trim().min(1).max(60),
    girlsToiletCondition: z.string().trim().min(1).max(60),
    separateStaffToilet: z.boolean(),
    handwashFacility: z.boolean(),
    drinkingWaterSource: z.string().trim().min(1).max(80),
    regularAvailability: z.boolean(),
    purifierFilter: z.boolean(),
    electricityConnection: z.boolean(),
    electricityFunctional: z.boolean(),
    solar: z.boolean(),
    computersAvailable: z.number().int().min(0),
    computersFunctional: z.number().int().min(0),
    internet: z.boolean(),
    smartClassroom: z.boolean(),
    projectorTv: z.boolean(),
    library: z.boolean(),
    books: z.number().int().min(0),
    midDayMeal: z.boolean(),
    kitchenShed: z.boolean(),
    cookAvailable: z.boolean(),
    sportsEquipment: z.boolean(),
    indoorGames: z.boolean(),
    groundCondition: z.string().trim().min(1).max(60),
    firstAidKit: z.boolean(),
    healthCheckDone: z.boolean(),
    vidyagamaBridgeCourse: z.boolean(),
    samagraShikshaFundsReceived: z.boolean(),
    ladFundWorksDone: z.boolean(),
    pendingGrantScheme: z.string().trim().max(200).nullable().optional(),
    changeReason: z.string().trim().max(300).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.boys + data.girls !== data.total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['total'],
        message: `Boys (${data.boys}) + Girls (${data.girls}) must equal Total (${data.total}).`,
      });
    }
    if (data.teachers + data.vacantPosts !== data.sanctionedPosts) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sanctionedPosts'],
        message: `Teachers (${data.teachers}) + Vacant Posts (${data.vacantPosts}) must equal Sanctioned Posts (${data.sanctionedPosts}).`,
      });
    }
    if (data.computersFunctional > data.computersAvailable) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['computersFunctional'],
        message: 'Functional computers cannot exceed available computers.',
      });
    }
    if (data.classroomsGood + data.minorRepair + data.majorRepair > data.classroomsTotal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['classroomsGood'],
        message: 'Sum of classroom conditions cannot exceed total classrooms.',
      });
    }
  });

export const noticeInputSchema = z.object({
  category: z.enum(['CIRCULAR', 'EXAM', 'HOLIDAY', 'EVENT', 'GENERAL']),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  isPinned: z.boolean().optional().default(false),
  titleEn: z.string().trim().min(3).max(200),
  titleUr: z.string().trim().max(200).nullable().optional(),
  titleKn: z.string().trim().max(200).nullable().optional(),
  bodyEn: z.string().trim().min(5).max(10000),
  bodyUr: z.string().trim().max(10000).nullable().optional(),
  bodyKn: z.string().trim().max(10000).nullable().optional(),
  attachmentUrl: z.string().trim().max(500).nullable().optional(),
  attachmentName: z.string().trim().max(200).nullable().optional(),
  attachmentType: z.string().trim().max(100).nullable().optional(),
});

export const eventInputSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']),
  titleEn: z.string().trim().min(3).max(200),
  titleUr: z.string().trim().max(200).nullable().optional(),
  titleKn: z.string().trim().max(200).nullable().optional(),
  descriptionEn: z.string().trim().min(5).max(5000),
  descriptionUr: z.string().trim().max(5000).nullable().optional(),
  descriptionKn: z.string().trim().max(5000).nullable().optional(),
  locationEn: z.string().trim().max(200).nullable().optional(),
  locationUr: z.string().trim().max(200).nullable().optional(),
  locationKn: z.string().trim().max(200).nullable().optional(),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  endDate: z
    .string()
    .datetime({ offset: true })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
    .nullable()
    .optional(),
  allDay: z.boolean().optional().default(true),
});

export const staffInputSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']),
  nameEn: z.string().trim().min(2).max(120),
  nameUr: z.string().trim().max(120).nullable().optional(),
  nameKn: z.string().trim().max(120).nullable().optional(),
  roleEn: z.string().trim().min(2).max(120),
  roleUr: z.string().trim().max(120).nullable().optional(),
  roleKn: z.string().trim().max(120).nullable().optional(),
  subjectEn: z.string().trim().max(120).nullable().optional(),
  subjectUr: z.string().trim().max(120).nullable().optional(),
  subjectKn: z.string().trim().max(120).nullable().optional(),
  qualificationEn: z.string().trim().max(150).nullable().optional(),
  qualificationUr: z.string().trim().max(150).nullable().optional(),
  qualificationKn: z.string().trim().max(150).nullable().optional(),
  photoUrl: z.string().trim().max(500).nullable().optional(),
  isHeadMaster: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).max(999).optional().default(10),
});

export const albumInputSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']),
  titleEn: z.string().trim().min(2).max(200),
  titleUr: z.string().trim().max(200).nullable().optional(),
  titleKn: z.string().trim().max(200).nullable().optional(),
  descriptionEn: z.string().trim().max(1000).nullable().optional(),
  descriptionUr: z.string().trim().max(1000).nullable().optional(),
  descriptionKn: z.string().trim().max(1000).nullable().optional(),
  eventDate: z.string().nullable().optional(),
});

export const programmeInputSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']),
  titleEn: z.string().trim().min(2).max(200),
  titleUr: z.string().trim().max(200).nullable().optional(),
  titleKn: z.string().trim().max(200).nullable().optional(),
  summaryEn: z.string().trim().min(5).max(500),
  summaryUr: z.string().trim().max(500).nullable().optional(),
  summaryKn: z.string().trim().max(500).nullable().optional(),
  detailsEn: z.string().trim().min(5).max(5000),
  detailsUr: z.string().trim().max(5000).nullable().optional(),
  detailsKn: z.string().trim().max(5000).nullable().optional(),
  iconName: z.string().trim().max(50).optional().default('Award'),
  sortOrder: z.number().int().min(0).max(999).optional().default(10),
});

export const pageUpdateSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']).optional().default('PUBLISHED'),
  titleEn: z.string().trim().min(2).max(200),
  titleUr: z.string().trim().max(200).nullable().optional(),
  titleKn: z.string().trim().max(200).nullable().optional(),
  contentEn: z.string().trim().min(5).max(20000),
  contentUr: z.string().trim().max(20000).nullable().optional(),
  contentKn: z.string().trim().max(20000).nullable().optional(),
  isPlaceholder: z.boolean().optional().default(false),
});

export const settingsUpdateSchema = z.object({
  show_hm_phone: z.enum(['true', 'false']),
  contact_email: z.string().trim().email().or(z.literal('')),
  facebook_url: z.string().trim().url().or(z.literal('')),
  youtube_url: z.string().trim().url().or(z.literal('')),
  retention_months: z.string().regex(/^(6|12|24|36)$/),
});

export const createUserSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(120),
  password: passwordPolicySchema,
  role: z.enum(['SUPER_ADMIN', 'EDITOR']),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['SUPER_ADMIN', 'EDITOR']).optional(),
  isActive: z.boolean().optional(),
  resetPassword: passwordPolicySchema.optional(),
});
