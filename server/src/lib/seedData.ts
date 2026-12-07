import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnv = path.resolve(__dirname, '..', '..', '..', '.env');
const serverEnv = path.resolve(__dirname, '..', '..', '.env');
if (fs.existsSync(rootEnv)) dotenv.config({ path: rootEnv });
if (fs.existsSync(serverEnv)) dotenv.config({ path: serverEnv });

export async function runSeed(prisma: PrismaClient, options?: { silent?: boolean }) {
  const log = (msg: string) => {
    if (!options?.silent) console.log(msg);
  };

  // 1. School (Single Source of Truth §1)
  await prisma.school.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      nameEn: 'GLPS (URDU) - AZAD NAGARA, W.NO 6',
      nameUr: 'گورنمنٹ لوئر پرائمری اسکول (اردو) – آزاد نگر، وارڈ نمبر 6',
      nameKn: 'ಸರ್ಕಾರಿ ಕಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ (ಉರ್ದು) – ಆಜಾದ್ ನಗರ, ವಾರ್ಡ್ ನಂ. 6',
      shortName: 'GLPS Urdu Azad Nagara',
      diseCode: '29140208808',
      block: 'DAVANAGERE(N)',
      constituency: 'Davanagere South',
      city: 'Davanagere',
      state: 'Karnataka',
      country: 'India',
      ward: '6',
      type: 'Primary (Government Lower Primary School)',
      medium: 'Urdu',
      buildingOwnership: 'Own',
      headMaster: 'Syed Mujeebulla',
      headMasterPhone: '9902218234',
      surveyDate: '2026-08-10',
      landAreaAcres: null,
      taglineEn:
        'Government Lower Primary School serving Ward No. 6, Azad Nagara (Tagline placeholder – editable by school admin)',
      taglineUr:
        'آزاد نگر، وارڈ نمبر 6 میں اردو میڈیم ابتدائی تعلیم کا سرکاری اسکول (نمونہ عبارت – ایڈمن پینل سے تبدیل کریں)',
      taglineKn:
        'ಆಜಾದ್ ನಗರ, ವಾರ್ಡ್ ನಂ. 6 ರಲ್ಲಿ ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿರುವ ಸರ್ಕಾರಿ ಉರ್ದು ಕಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ (ಮಾದರಿ ಪಠ್ಯ – ಆಡಳಿತದಿಂದ ಸಂಪಾದಿಸಬಹುದು)',
      addressEn:
        'Azad Nagara, Ward No. 6, Davanagere, Karnataka, India (Full street address to be updated by school)',
      addressUr:
        'آزاد نگر، وارڈ نمبر 6، داونگیرے، کرناٹک، انڈیا (مکمل پتہ اسکول کی جانب سے اپڈیٹ کیا جائے گا)',
      addressKn:
        'ಆಜಾದ್ ನಗರ, ವಾರ್ಡ್ ನಂ. 6, ದಾವಣಗೆರೆ, ಕರ್ನಾಟಕ, ಭಾರತ (ಪೂರ್ಣ ವಿಳಾಸವನ್ನು ಶಾಲೆಯಿಂದ ನವೀಕರಿಸಬೇಕು)',
      mapLat: null,
      mapLng: null,
      logoUrl: null,
    },
  });
  log('Seeded School record');

  // 2. Stats (Single Source of Truth §1)
  const existingStats = await prisma.stats.findFirst({ where: { isCurrent: true } });
  if (!existingStats) {
    await prisma.stats.create({
      data: {
        version: 1,
        isCurrent: true,
        boys: 69,
        girls: 184,
        total: 253,
        sc: 0,
        st: 0,
        obc: 0,
        minority: 253,
        cwsn: 3,
        teachers: 10,
        sanctionedPosts: 11,
        vacantPosts: 1,
        contractGuestTeachers: 1,
        classroomsTotal: 14,
        classroomsGood: 12,
        minorRepair: 0,
        majorRepair: 0,
        additionalRoomsRequired: 0,
        compoundWall: 'Partial',
        playground: true,
        playgroundCondition: 'Good',
        boysToiletUnits: 2,
        girlsToiletUnits: 2,
        boysToiletCondition: 'Good',
        girlsToiletCondition: 'Good',
        separateStaffToilet: true,
        handwashFacility: true,
        drinkingWaterSource: 'Borewell',
        regularAvailability: true,
        purifierFilter: false,
        electricityConnection: true,
        electricityFunctional: true,
        solar: false,
        computersAvailable: 20,
        computersFunctional: 18,
        internet: true,
        smartClassroom: true,
        projectorTv: true,
        library: true,
        books: 1868,
        midDayMeal: true,
        kitchenShed: true,
        cookAvailable: true,
        sportsEquipment: true,
        indoorGames: true,
        groundCondition: 'Good',
        firstAidKit: true,
        healthCheckDone: true,
        vidyagamaBridgeCourse: true,
        samagraShikshaFundsReceived: true,
        ladFundWorksDone: false,
        pendingGrantScheme: null,
        changeReason: 'Initial seed from Davanagere South Constituency Survey 2025-26',
        updatedByEmail: 'system-seed',
      },
    });
    log('Seeded Stats record');
  }

  // 3. Internal Survey Notes (ADMIN ONLY - §1)
  const existingNote = await prisma.internalNote.findFirst();
  if (!existingNote) {
    await prisma.internalNote.create({
      data: {
        majorIssueObserved: 'CC Camera',
        immediateActionRequired: true,
        priorityLevel: 'High',
        remarks: null,
        surveyorName: 'Ameer Irshad',
        surveyorDesignation: 'CRP Urdu Maganahalli',
        status: 'OPEN',
      },
    });
    log('Seeded InternalNote (admin-only)');
  }

  // 4. Staff (Seed Head Master only; teacher cards are admin-added)
  const existingHm = await prisma.staffMember.findFirst({ where: { isHeadMaster: true } });
  if (!existingHm) {
    await prisma.staffMember.create({
      data: {
        status: 'PUBLISHED',
        nameEn: 'Syed Mujeebulla',
        nameUr: 'سید مجیب اللہ',
        nameKn: 'ಸೈಯದ್ ಮುಜೀಬುಲ್ಲಾ',
        roleEn: 'Head Master',
        roleUr: 'ہیڈ ماسٹر (صدر مدرس)',
        roleKn: 'ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು',
        isHeadMaster: true,
        sortOrder: 1,
      },
    });
    log('Seeded Head Master staff card');
  }

  // 5. Programmes & Schemes (§5)
  const programmes = [
    {
      slug: 'mid-day-meal',
      titleEn: 'Mid-Day Meal Scheme (PM POSHAN)',
      titleUr: 'مڈ ڈے میل اسکیم (پی ایم پوشن)',
      titleKn: 'ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಯೂಟ ಯೋಜನೆ (ಪಿಎಂ ಪೋಷಣ್)',
      summaryEn:
        'Nutritious cooked meals provided to enrolled primary school students on school days.',
      summaryUr: 'اسکول کے دنوں میں تمام طلبہ کو غذائیت سے بھرپور پکا ہوا دوپہر کا کھانا فراہم کیا جاتا ہے۔',
      summaryKn: 'ಶಾಲಾ ದಿನಗಳಲ್ಲಿ ದಾಖಲಾದ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಪೌಷ್ಟಿಕ ಬಿಸಿಯೂಟವನ್ನು ಒದಗಿಸಲಾಗುತ್ತದೆ.',
      detailsEn:
        'Under the Mid-Day Meal programme, the school operates an on-campus kitchen shed with dedicated cook support to provide warm, nutritious meals to children, supporting classroom attendance and child nutrition.',
      detailsUr:
        'مڈ ڈے میل پروگرام کے تحت اسکول میں کچن شیڈ اور باورچی کی سہولت موجود ہے تاکہ بچوں کو روزانہ صاف اور صحت بخش دوپہر کا کھانا فراہم کیا جا سکے۔',
      detailsKn:
        'ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಯೂಟ ಯೋಜನೆಯಡಿ, ಶಾಲೆಯಲ್ಲಿ ಅಡುಗೆಮನೆ ಮತ್ತು ಅಡುಗೆ ಸಿಬ್ಬಂದಿಯ ಸೌಲಭ್ಯವಿದ್ದು ಮಕ್ಕಳಿಗೆ ಪೌಷ್ಟಿಕ ಆಹಾರವನ್ನು ನೀಡಲಾಗುತ್ತದೆ.',
      iconName: 'Utensils',
      sortOrder: 1,
    },
    {
      slug: 'vidyagama-bridge-course',
      titleEn: 'Vidyagama & Bridge Course',
      titleUr: 'ودیاگاما اور برج کورس',
      titleKn: 'ವಿದ್ಯಾಗಮ ಮತ್ತು ಸೇತುಬಂಧ ಕೋರ್ಸ್',
      summaryEn:
        'Foundational learning continuity and bridge support for primary learners.',
      summaryUr: 'ابتدائی طلبہ کے لیے بنیادی تعلیمی تسلسل اور برج کورس کی سہولت۔',
      summaryKn: 'ಪ್ರಾಥಮಿಕ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮೂಲಭೂತ ಕಲಿಕೆ ಮತ್ತು ಸೇತುಬಂಧ ಬೆಂಬಲ.',
      detailsEn:
        'The Vidyagama and Bridge Course initiative helps students strengthen foundational literacy and numeracy skills and bridges learning gaps across primary grades.',
      detailsUr:
        'ودیاگاما اور برج کورس پروگرام طلبہ میں بنیادی خواندگی اور حساب دانی کی مہارتوں کو مضبوط بنانے میں مدد کرتا ہے۔',
      detailsKn:
        'ವಿದ್ಯಾಗಮ ಮತ್ತು ಸೇತುಬಂಧ ಕಾರ್ಯಕ್ರಮವು ವಿದ್ಯಾರ್ಥಿಗಳಲ್ಲಿ ಮೂಲಭೂತ ಓದು, ಬರಹ ಮತ್ತು ಗಣಿತ ಕೌಶಲ್ಯಗಳನ್ನು ಬಲಪಡಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      iconName: 'BookOpenCheck',
      sortOrder: 2,
    },
    {
      slug: 'samagra-shiksha',
      titleEn: 'Samagra Shiksha Abhiyan',
      titleUr: 'سمگر شکشا ابھیان',
      titleKn: 'ಸಮಗ್ರ ಶಿಕ್ಷಾ ಅಭಿಯಾನ',
      summaryEn:
        'Integrated government programme supporting school grants, infrastructure, and inclusive education.',
      summaryUr: 'اسکول گرانٹس، بنیادی ڈھانچے اور شمولیاتی تعلیم کے لیے مرکزی و ریاستی پروگرام۔',
      summaryKn: 'ಶಾಲಾ ಅನುದಾನ, ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಒಳಗೊಳ್ಳುವ ಶಿಕ್ಷಣವನ್ನು ಬೆಂಬಲಿಸುವ ಸಮಗ್ರ ಯೋಜನೆ.',
      detailsEn:
        'Samagra Shiksha supports equitable, inclusive quality school education including annual school grants, learning resources, and support for Children With Special Needs (CWSN).',
      detailsUr:
        'سمگر شکشا اسکیم معیاری اور شمولیاتی تعلیم، تعلیمی وسائل، اور خصوصی ضروریات والے بچوں (CWSN) کی معاونت کے لیے اسکول کو گرانٹس فراہم کرتی ہے۔',
      detailsKn:
        'ಸಮಗ್ರ ಶಿಕ್ಷಾ ಯೋಜನೆಯು ಶಾಲಾ ಅನುದಾನ, ಕಲಿಕಾ ಸಂಪನ್ಮೂಲಗಳು ಮತ್ತು ವಿಶೇಷ ಅಗತ್ಯವುಳ್ಳ ಮಕ್ಕಳ (CWSN) ಬೆಂಬಲವನ್ನು ಒದಗಿಸುತ್ತದೆ.',
      iconName: 'Landmark',
      sortOrder: 3,
    },
    {
      slug: 'school-health-check',
      titleEn: 'School Health Check-Up & First Aid',
      titleUr: 'اسکول ہیلتھ چیک اپ اور فرسٹ ایڈ',
      titleKn: 'ಶಾಲಾ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಮತ್ತು ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ',
      summaryEn:
        'Periodic student health screenings and on-campus first-aid preparedness.',
      summaryUr: 'طلبہ کے لیے باقاعدہ طبی معائنہ اور اسکول میں ابتدائی طبی امداد (فرسٹ ایڈ) کی دستیابی۔',
      summaryKn: 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ನಿಯಮಿತ ಆರೋಗ್ಯ ತಪಾಸಣೆ ಮತ್ತು ಶಾಲೆಯಲ್ಲಿ ಪ್ರಥಮ ಚಿಕಿತ್ಸಾ ಕಿಟ್ ಸೌಲಭ್ಯ.',
      detailsEn:
        'Periodic health check-ups are conducted in coordination with local health authorities, complemented by a stocked First Aid kit and handwashing facilities on campus.',
      detailsUr:
        'مقامی محکمہ صحت کے تعاون سے طلبہ کا باقاعدہ طبی معائنہ کیا جاتا ہے اور اسکول میں فرسٹ ایڈ کٹ اور ہاتھ دھونے کی سہولت دستیاب ہے۔',
      detailsKn:
        'ಸ್ಥಳೀಯ ಆರೋಗ್ಯ ಇಲಾಖೆಯ ಸಹಯೋಗದೊಂದಿಗೆ ನಿಯಮಿತ ಆರೋಗ್ಯ ತಪಾಸಣೆ ನಡೆಸಲಾಗುತ್ತದೆ ಮತ್ತು ಶಾಲೆಯಲ್ಲಿ ಪ್ರಥಮ ಚಿಕಿತ್ಸಾ ಕಿಟ್ ಹಾಗೂ ಕೈ ತೊಳೆಯುವ ಸೌಲಭ್ಯವಿದೆ.',
      iconName: 'HeartPulse',
      sortOrder: 4,
    },
  ];

  for (const p of programmes) {
    await prisma.programme.upsert({
      where: { slug: p.slug },
      update: {},
      create: { ...p, status: 'PUBLISHED' },
    });
  }
  log('Seeded Programmes');

  // 6. Editable Placeholder Pages (§5)
  const pages = [
    {
      slug: 'hm-message',
      titleEn: "Head Master's Message",
      titleUr: 'ہیڈ ماسٹر کا پیغام',
      titleKn: 'ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಸಂದೇಶ',
      contentEn:
        '[Placeholder – to be provided by the school] Welcome to GLPS (Urdu) Azad Nagara, Ward No. 6, Davanagere. Our Head Master Syed Mujeebulla and the teaching staff can update this welcome message from the Admin Panel under Pages.',
      contentUr:
        '[نمونہ عبارت – اسکول کی جانب سے فراہم کی جانی ہے] گورنمنٹ لوئر پرائمری اسکول (اردو) آزاد نگر، وارڈ نمبر 6، داونگیرے میں خوش آمدید۔ ہیڈ ماسٹر سید مجیب اللہ اور عملہ ایڈمن پینل کے ذریعے اس پیغام کو اپڈیٹ کر سکتے ہیں۔',
      contentKn:
        '[ಮಾದರಿ ಪಠ್ಯ – ಶಾಲೆಯಿಂದ ಒದಗಿಸಬೇಕಾಗಿದೆ] ಸರ್ಕಾರಿ ಕಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ (ಉರ್ದು) ಆಜಾದ್ ನಗರ, ವಾರ್ಡ್ ನಂ. 6, ದಾವಣಗೆರೆಗೆ ಸ್ವಾಗತ. ಮುಖ್ಯೋಪಾಧ್ಯಾಯರಾದ ಸೈಯದ್ ಮುಜೀಬುಲ್ಲಾ ಅವರು ಆಡಳಿತ ಫಲಕದಿಂದ ಈ ಸಂದೇಶವನ್ನು ನವೀಕರಿಸಬಹುದು.',
      isPlaceholder: true,
    },
    {
      slug: 'vision-mission',
      titleEn: 'Vision & Mission',
      titleUr: 'وژن اور مشن',
      titleKn: 'ದೃಷ್ಟಿ ಮತ್ತು ಧ್ಯೇಯ',
      contentEn:
        '[Placeholder – to be provided by the school] School vision and mission statements will be updated here by the school administration.',
      contentUr:
        '[نمونہ عبارت – اسکول کی جانب سے فراہم کی جانی ہے] اسکول کا وژن اور مشن جلد ہی اسکول انتظامیہ کی جانب سے یہاں اپڈیٹ کیا جائے گا۔',
      contentKn:
        '[ಮಾದರಿ ಪಠ್ಯ – ಶಾಲೆಯಿಂದ ಒದಗಿಸಬೇಕಾಗಿದೆ] ಶಾಲೆಯ ದೃಷ್ಟಿ ಮತ್ತು ಧ್ಯೇಯೋದ್ದೇಶಗಳನ್ನು ಶಾಲಾ ಆಡಳಿತವು ಇಲ್ಲಿ ನವೀಕರಿಸುತ್ತದೆ.',
      isPlaceholder: true,
    },
    {
      slug: 'about',
      titleEn: 'About Our School',
      titleUr: 'ہمارے اسکول کے بارے میں',
      titleKn: 'ನಮ್ಮ ಶಾಲೆಯ ಬಗ್ಗೆ',
      contentEn:
        '[Placeholder – to be provided by the school] GLPS (Urdu) Azad Nagara, Ward No. 6 is a government lower primary school in Davanagere (North) Block, Davanagere South Constituency, Karnataka. Additional school history and community background can be added by the school admin.',
      contentUr:
        '[نمونہ عبارت – اسکول کی جانب سے فراہم کی جانی ہے] گورنمنٹ لوئر پرائمری اسکول (اردو) آزاد نگر، وارڈ نمبر 6 داونگیرے (نارتھ) بلاک، داونگیرے ساؤتھ حلقہ، کرناٹک کا ایک سرکاری لوئر پرائمری اسکول ہے۔ اسکول کی تاریخ اور مزید تفصیلات ایڈمن پینل سے شامل کی جا سکتی ہیں۔',
      contentKn:
        '[ಮಾದರಿ ಪಠ್ಯ – ಶಾಲೆಯಿಂದ ಒದಗಿಸಬೇಕಾಗಿದೆ] ಸರ್ಕಾರಿ ಕಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ (ಉರ್ದು) ಆಜಾದ್ ನಗರ, ವಾರ್ಡ್ ನಂ. 6 ದಾವಣಗೆರೆ (ಉತ್ತರ) ಬ್ಲಾಕ್, ದಾವಣಗೆರೆ ದಕ್ಷಿಣ ಕ್ಷೇತ್ರದ ಸರ್ಕಾರಿ ಕಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆಯಾಗಿದೆ. ಹೆಚ್ಚಿನ ವಿವರಗಳನ್ನು ಆಡಳಿತ ಫಲಕದಿಂದ ಸೇರಿಸಬಹುದು.',
      isPlaceholder: true,
    },
    {
      slug: 'admissions',
      titleEn: 'Admissions Information',
      titleUr: 'داخلہ سے متعلق معلومات',
      titleKn: 'ದಾಖಲಾತಿ ಮಾಹಿತಿ',
      contentEn:
        '[Placeholder – to be provided by the school]\n\n• Age Criteria: As per Karnataka Department of School Education & Literacy norms (to be confirmed by school).\n• Documents Commonly Required: Birth certificate / age proof, parent ID & address verification, previous school Transfer Certificate if applicable (to be confirmed by school).\n• Admission Schedule: Academic year enrolment dates to be updated by the Head Master.\n\nNote: Please submit an admission enquiry below or visit the school office during working hours.',
      contentUr:
        '[نمونہ عبارت – اسکول کی جانب سے فراہم کی جانی ہے]\n\n• عمر کی حد: محکمہ اسکولی تعلیم کرناٹک کے قواعد کے مطابق (اسکول سے تصدیق کریں)۔\n• مطلوبہ دستاویزات: پیدائش کا سرٹیفکیٹ، والدین کی شناخت/پتہ کا ثبوت، سابقہ اسکول کا ٹی سی اگر لاگو ہو (اسکول سے تصدیق کریں)۔\n• داخلہ کی تاریخیں: تعلیمی سال کے داخلے کی تاریخیں ہیڈ ماسٹر کے ذریعے اپڈیٹ کی جائیں گی۔\n\nنوٹ: براہ کرم نیچے داخلہ انکوائری فارم پُر کریں یا اسکول کے اوقات میں دفتر تشریف لائیں۔',
      contentKn:
        '[ಮಾದರಿ ಪಠ್ಯ – ಶಾಲೆಯಿಂದ ಒದಗಿಸಬೇಕಾಗಿದೆ]\n\n• ವಯೋಮಿತಿ: ಕರ್ನಾಟಕ ಶಾಲಾ ಶಿಕ್ಷಣ ಇಲಾಖೆಯ ನಿಯಮಗಳ ಪ್ರಕಾರ (ಶಾಲೆಯಿಂದ ದೃಢೀಕರಿಸಬೇಕು).\n• ಅಗತ್ಯ ದಾಖಲೆಗಳು: ಜನನ ಪ್ರಮಾಣಪತ್ರ, ಪೋಷಕರ ಗುರುತಿನ/ವಿಳಾಸ ಪುರಾವೆ, ಹಿಂದಿನ ಶಾಲೆಯ ವರ್ಗಾವಣೆ ಪ್ರಮಾಣಪತ್ರ (ಅನ್ವಯಿಸಿದರೆ).\n• ದಾಖಲಾತಿ ವೇಳಾಪಟ್ಟಿ: ಶೈಕ್ಷಣಿಕ ವರ್ಷದ ದಿನಾಂಕಗಳನ್ನು ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು ನವೀಕರಿಸುತ್ತಾರೆ.\n\nಸೂಚನೆ: ದಯವಿಟ್ಟು ಕೆಳಗಿನ ದಾಖಲಾತಿ ವಿಚಾರಣೆ ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ ಅಥವಾ ಶಾಲಾ ಸಮಯದಲ್ಲಿ ಕಚೇರಿಗೆ ಭೇಟಿ ನೀಡಿ.',
      isPlaceholder: true,
    },
  ];

  for (const pg of pages) {
    await prisma.page.upsert({
      where: { slug: pg.slug },
      update: {},
      create: { ...pg, status: 'PUBLISHED' },
    });
  }
  log('Seeded Pages');

  // 7. 3 Sample DRAFT Notices (§8)
  const sampleNotices = [
    {
      slug: 'sample-academic-calendar-notice',
      category: 'CIRCULAR',
      status: 'DRAFT',
      isPinned: false,
      titleEn: 'SAMPLE – edit or delete: Academic Year Circular',
      titleUr: 'نمونہ – ترمیم یا حذف کریں: تعلیمی سال کا سرکلر',
      titleKn: 'ಮಾದರಿ – ಸಂಪಾದಿಸಿ ಅಥವಾ ಅಳಿಸಿ: ಶೈಕ್ಷಣಿಕ ವರ್ಷದ ಸುತ್ತೋಲೆ',
      bodyEn:
        'This is a sample draft notice created during setup. Please edit this text with real school information or delete it from the Admin Panel before publishing.',
      bodyUr:
        'یہ سیٹ اپ کے دوران بنایا گیا ایک نمونہ ڈرافٹ نوٹس ہے۔ شائع کرنے سے پہلے براہ کرم اسے حقیقی معلومات سے تبدیل کریں یا حذف کریں۔',
      bodyKn:
        'ಇದು ಸೆಟಪ್ ಸಮಯದಲ್ಲಿ ರಚಿಸಲಾದ ಮಾದರಿ ಕರಡು ಸೂಚನೆಯಾಗಿದೆ. ಪ್ರಕಟಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಇದನ್ನು ಸಂಪಾದಿಸಿ ಅಥವಾ ಅಳಿಸಿ.',
    },
    {
      slug: 'sample-parent-meeting-notice',
      category: 'EVENT',
      status: 'DRAFT',
      isPinned: false,
      titleEn: 'SAMPLE – edit or delete: Parent-Teacher Interaction',
      titleUr: 'نمونہ – ترمیم یا حذف کریں: والدین اور اساتذہ کی میٹنگ',
      titleKn: 'ಮಾದರಿ – ಸಂಪಾದಿಸಿ ಅಥವಾ ಅಳಿಸಿ: ಪೋಷಕ-ಶಿಕ್ಷಕರ ಸಭೆ',
      bodyEn:
        'This is a sample draft notice for parent-teacher meetings. Edit the date, time, and agenda or delete this draft from Admin.',
      bodyUr:
        'یہ والدین اور اساتذہ کی میٹنگ کے لیے ایک نمونہ نوٹس ہے۔ براہ کرم تاریخ اور وقت درج کریں یا اسے حذف کریں۔',
      bodyKn:
        'ಇದು ಪೋಷಕ-ಶಿಕ್ಷಕರ ಸಭೆಗಾಗಿ ಮಾದರಿ ಕರಡು ಸೂಚನೆಯಾಗಿದೆ. ದಿನಾಂಕ ಮತ್ತು ಸಮಯವನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಅಳಿಸಿ.',
    },
    {
      slug: 'sample-holiday-announcement',
      category: 'HOLIDAY',
      status: 'DRAFT',
      isPinned: false,
      titleEn: 'SAMPLE – edit or delete: School Holiday Notice',
      titleUr: 'نمونہ – ترمیم یا حذف کریں: اسکول کی تعطیل کا اعلان',
      titleKn: 'ಮಾದರಿ – ಸಂಪಾದಿಸಿ ಅಥವಾ ಅಳಿಸಿ: ಶಾಲಾ ರಜೆ ಸೂಚನೆ',
      bodyEn:
        'This is a sample draft holiday notice. Replace with official Karnataka Education Department holiday circulars before publishing.',
      bodyUr:
        'یہ تعطیل کا ایک نمونہ ڈرافٹ نوٹس ہے۔ شائع کرنے سے پہلے سرکاری تعطیلات کی تفصیلات شامل کریں۔',
      bodyKn:
        'ಇದು ಮಾದರಿ ರಜಾ ಸೂಚನೆಯಾಗಿದೆ. ಪ್ರಕಟಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ರಜಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.',
    },
  ];

  for (const n of sampleNotices) {
    await prisma.notice.upsert({
      where: { slug: n.slug },
      update: {},
      create: n,
    });
  }
  log('Seeded 3 sample DRAFT notices');

  // 8. Default Settings
  const defaultSettings: Array<{ key: string; value: string }> = [
    { key: 'show_hm_phone', value: 'true' },
    { key: 'contact_email', value: '' },
    { key: 'facebook_url', value: '' },
    { key: 'youtube_url', value: '' },
    { key: 'retention_months', value: '12' },
  ];

  for (const s of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
  log('Seeded Settings');

  // 9. Super Admin User from env vars ONLY (never hardcode credentials)
  const existingUser = await prisma.user.findFirst();
  if (!existingUser) {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (adminEmail && adminPassword) {
      if (adminPassword.length < 12) {
        throw new Error('ADMIN_PASSWORD must be at least 12 characters long');
      }
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          email: adminEmail,
          name: 'School Super Admin',
          passwordHash,
          role: 'SUPER_ADMIN',
          mustChangePassword: true,
          isActive: true,
        },
      });
      log(`Seeded initial SUPER_ADMIN user (${adminEmail}) with mustChangePassword=true`);
    } else {
      log(
        'WARNING: ADMIN_EMAIL or ADMIN_PASSWORD not set in environment; skipped seeding initial SUPER_ADMIN user.',
      );
    }
  }
}

// Run when executed directly as a script
const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  const prisma = new PrismaClient();
  runSeed(prisma)
    .then(async () => {
      await prisma.$disconnect();
      console.log('Seed completed successfully.');
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
