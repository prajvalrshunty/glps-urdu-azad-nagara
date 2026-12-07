import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import type { School, Stats } from '@prisma/client';
import { computeDerivedMetrics } from './stats.js';
import { shapeUrduForPdf } from './urduShaper.js';

export type ReportLang = 'ur' | 'en' | 'kn';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, '..', '..', 'assets', 'fonts');

function resolveFont(filename: string): string | null {
  const full = path.join(FONTS_DIR, filename);
  return fs.existsSync(full) ? full : null;
}

interface Labels {
  reportTitle: string;
  schoolProfile: string;
  enrolmentTitle: string;
  staffTitle: string;
  infraTitle: string;
  facilitiesTitle: string;
  schemesTitle: string;
  sourceFooter: string;
  diseCode: string;
  block: string;
  constituency: string;
  ward: string;
  headMaster: string;
  surveyDate: string;
  landArea: string;
  notRecorded: string;
  boys: string;
  girls: string;
  totalStudents: string;
  minority: string;
  cwsn: string;
  studentTeacherRatio: string;
  girlsShare: string;
  teachers: string;
  sanctioned: string;
  vacant: string;
  guestTeachers: string;
  classrooms: string;
  compoundWall: string;
  playground: string;
  drinkingWater: string;
  electricity: string;
  computers: string;
  libraryBooks: string;
  midDayMeal: string;
  smartClassroom: string;
  internet: string;
  toilets: string;
  handwash: string;
  firstAid: string;
  healthCheck: string;
  yes: string;
  no: string;
}

const LABELS: Record<ReportLang, Labels> = {
  en: {
    reportTitle: 'School Report Card (2025-26)',
    schoolProfile: 'School Profile',
    enrolmentTitle: 'Enrolment & Derived Indicators',
    staffTitle: 'Teaching Staff',
    infraTitle: 'Classrooms & Infrastructure',
    facilitiesTitle: 'Facilities Checklist',
    schemesTitle: 'Programmes & Schemes',
    sourceFooter: 'Source: Davanagere South Constituency Government School Survey 2025-26, surveyed 10 Aug 2026.',
    diseCode: 'DISE Code',
    block: 'Block',
    constituency: 'Constituency',
    ward: 'Ward No.',
    headMaster: 'Head Master',
    surveyDate: 'Survey Date',
    landArea: 'Land Area',
    notRecorded: 'Not recorded',
    boys: 'Boys',
    girls: 'Girls',
    totalStudents: 'Total Students',
    minority: 'Minority Students',
    cwsn: 'CWSN',
    studentTeacherRatio: 'Student-Teacher Ratio',
    girlsShare: 'Girls Share',
    teachers: 'Working Teachers',
    sanctioned: 'Sanctioned Posts',
    vacant: 'Vacant Posts',
    guestTeachers: 'Contract / Guest Teachers',
    classrooms: 'Classrooms (Good / Total)',
    compoundWall: 'Compound Wall',
    playground: 'Playground',
    drinkingWater: 'Drinking Water',
    electricity: 'Electricity (Functional)',
    computers: 'Computers (Functional / Available)',
    libraryBooks: 'Library Books',
    midDayMeal: 'Mid-Day Meal & Kitchen Shed',
    smartClassroom: 'Smart Classroom & Projector/TV',
    internet: 'Internet Connectivity',
    toilets: 'Boys / Girls Toilets',
    handwash: 'Handwash Facility',
    firstAid: 'First Aid Kit',
    healthCheck: 'Health Check-up Done',
    yes: 'Available / Yes',
    no: 'No',
  },
  ur: {
    reportTitle: 'اسکول رپورٹ کارڈ (2025-26)',
    schoolProfile: 'اسکول کا تعارف',
    enrolmentTitle: 'طلبہ کا اندراج اور اہم اشاریے',
    staffTitle: 'تدریسی عملہ',
    infraTitle: 'کمرۂ جماعت اور بنیادی ڈھانچہ',
    facilitiesTitle: 'سہولیات کی فہرست',
    schemesTitle: 'سرکاری اسکیمیں اور پروگرام',
    sourceFooter: 'ماخذ: داونگیرے ساؤتھ حلقہ گورنمنٹ اسکول سروے 2025-26، سروے کی تاریخ: 10 اگست 2026',
    diseCode: 'ڈائس کوڈ',
    block: 'بلاک',
    constituency: 'حلقہ',
    ward: 'وارڈ نمبر',
    headMaster: 'ہیڈ ماسٹر',
    surveyDate: 'سروے کی تاریخ',
    landArea: 'اراضی کا رقبہ',
    notRecorded: 'درج نہیں ہے',
    boys: 'لڑکے',
    girls: 'لڑکیاں',
    totalStudents: 'کل طلبہ',
    minority: 'اقلیتی طلبہ',
    cwsn: 'خصوصی ضروریات (CWSN)',
    studentTeacherRatio: 'طالب علم اور استاد کا تناسب',
    girlsShare: 'لڑکیوں کا تناسب',
    teachers: 'موجودہ اساتذہ',
    sanctioned: 'منظور شدہ اسامیاں',
    vacant: 'خالی اسامیاں',
    guestTeachers: 'مہمان / کنٹریکٹ اساتذہ',
    classrooms: 'کلاس رومز (اچھی حالت / کل)',
    compoundWall: 'احاطہ کی دیوار',
    playground: 'کھیل کا میدان',
    drinkingWater: 'پینے کا پانی',
    electricity: 'بجلی (فعال)',
    computers: 'کمپیوٹر (فعال / دستیاب)',
    libraryBooks: 'لائبریری کی کتابیں',
    midDayMeal: 'مڈ ڈے میل اور کچن شیڈ',
    smartClassroom: 'اسمارٹ کلاس روم اور پروجیکٹر',
    internet: 'انٹرنیٹ سہولت',
    toilets: 'لڑکوں اور لڑکیوں کے بیت الخلا',
    handwash: 'ہاتھ دھونے کی سہولت',
    firstAid: 'فرسٹ ایڈ کٹ',
    healthCheck: 'صحت کا معائنہ',
    yes: 'دستیاب / ہاں',
    no: 'نہیں',
  },
  kn: {
    reportTitle: 'ಶಾಲಾ ವರದಿ ಕಾರ್ಡ್ (2025-26)',
    schoolProfile: 'ಶಾಲಾ ವಿವರ',
    enrolmentTitle: 'ದಾಖಲಾತಿ ಮತ್ತು ಪ್ರಮುಖ ಸೂಚ್ಯಂಕಗಳು',
    staffTitle: 'ಬೋಧಕ ಸಿಬ್ಬಂದಿ',
    infraTitle: 'ತರಗತಿ ಕೊಠಡಿಗಳು ಮತ್ತು ಮೂಲಸೌಕರ್ಯ',
    facilitiesTitle: 'ಸೌಲಭ್ಯಗಳ ಪಟ್ಟಿ',
    schemesTitle: 'ಯೋಜನೆಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳು',
    sourceFooter: 'ಮೂಲ: ದಾವಣಗೆರೆ ದಕ್ಷಿಣ ಕ್ಷೇತ್ರ ಸರ್ಕಾರಿ ಶಾಲಾ ಸಮೀಕ್ಷೆ 2025-26, ಸಮೀಕ್ಷೆ ದಿನಾಂಕ: 10 ಆಗಸ್ಟ್ 2026.',
    diseCode: 'ಡೈಸ್ ಕೋಡ್',
    block: 'ಬ್ಲಾಕ್',
    constituency: 'ಕ್ಷೇತ್ರ',
    ward: 'ವಾರ್ಡ್ ನಂ.',
    headMaster: 'ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು',
    surveyDate: 'ಸಮೀಕ್ಷೆ ದಿನಾಂಕ',
    landArea: 'ಭೂ ವಿಸ್ತೀರ್ಣ',
    notRecorded: 'ದಾಖಲಾಗಿಲ್ಲ',
    boys: 'ಬಾಲಕರು',
    girls: 'ಬಾಲಕಿಯರು',
    totalStudents: 'ಒಟ್ಟು ವಿದ್ಯಾರ್ಥಿಗಳು',
    minority: 'ಅಲ್ಪಸಂಖ್ಯಾತ ವಿದ್ಯಾರ್ಥಿಗಳು',
    cwsn: 'ವಿಶೇಷ ಅಗತ್ಯವುಳ್ಳ ಮಕ್ಕಳು (CWSN)',
    studentTeacherRatio: 'ವಿದ್ಯಾರ್ಥಿ-ಶಿಕ್ಷಕರ ಅನುಪಾತ',
    girlsShare: 'ಬಾಲಕಿಯರ ಪ್ರಮಾಣ',
    teachers: 'ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿರುವ ಶಿಕ್ಷಕರು',
    sanctioned: 'ಮಂಜೂರಾದ ಹುದ್ದೆಗಳು',
    vacant: 'ಖಾಲಿ ಹುದ್ದೆಗಳು',
    guestTeachers: 'ಅತಿಥಿ ಶಿಕ್ಷಕರು',
    classrooms: 'ತರಗತಿ ಕೊಠಡಿಗಳು (ಉತ್ತಮ / ಒಟ್ಟು)',
    compoundWall: 'ಕಾಂಪೌಂಡ್ ಗೋಡೆ',
    playground: 'ಆಟದ ಮೈದಾನ',
    drinkingWater: 'ಕುಡಿಯುವ ನೀರು',
    electricity: 'ವಿದ್ಯುತ್ (ಕಾರ್ಯನಿರತ)',
    computers: 'ಕಂಪ್ಯೂಟರ್‌ಗಳು (ಕಾರ್ಯನಿರತ / ಲಭ್ಯ)',
    libraryBooks: 'ಗ್ರಂಥಾಲಯ ಪುಸ್ತಕಗಳು',
    midDayMeal: 'ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಯೂಟ ಮತ್ತು ಅಡುಗೆಮನೆ',
    smartClassroom: 'ಸ್ಮಾರ್ಟ್ ತರಗತಿ ಮತ್ತು ಪ್ರೊಜೆಕ್ಟರ್',
    internet: 'ಇಂಟರ್ನೆಟ್ ಸೌಲಭ್ಯ',
    toilets: 'ಬಾಲಕರ / ಬಾಲಕಿಯರ ಶೌಚಾಲಯ',
    handwash: 'ಕೈ ತೊಳೆಯುವ ಸೌಲಭ್ಯ',
    firstAid: 'ಪ್ರಥಮ ಚಿಕಿತ್ಸಾ ಕಿಟ್',
    healthCheck: 'ಆರೋಗ್ಯ ತಪಾಸಣೆ',
    yes: 'ಲಭ್ಯವಿದೆ / ಹೌದು',
    no: 'ಇಲ್ಲ',
  },
};

export async function generateReportCardPdf(
  school: School,
  stats: Stats,
  lang: ReportLang,
): Promise<Buffer> {
  const derived = computeDerivedMetrics(stats, school);
  const L = LABELS[lang] || LABELS.en;

  const notoSans = resolveFont('NotoSans-Regular.ttf');
  const notoSansBold = resolveFont('NotoSans-Bold.ttf');
  const notoArabic = resolveFont('NotoNaskhArabic-Regular.ttf');
  const notoKannada = resolveFont('NotoSansKannada-Regular.ttf');

  const doc = new PDFDocument({
    size: 'A4',
    margin: 42,
    info: {
      Title: `${school.nameEn} - Report Card (${lang.toUpperCase()})`,
      Author: school.shortName,
      Subject: 'Government Lower Primary School Report Card 2025-26',
    },
  });

  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  const endPromise = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  if (notoSans) doc.registerFont('BodyEn', notoSans);
  if (notoSansBold) doc.registerFont('BoldEn', notoSansBold);
  if (notoArabic) doc.registerFont('BodyUr', notoArabic);
  if (notoKannada) doc.registerFont('BodyKn', notoKannada);

  const activeFont =
    lang === 'ur' && notoArabic
      ? 'BodyUr'
      : lang === 'kn' && notoKannada
        ? 'BodyKn'
        : notoSans
          ? 'BodyEn'
          : 'Helvetica';

  const headingFont =
    lang === 'en' && notoSansBold ? 'BoldEn' : activeFont;

  const fmt = (text: string) => (lang === 'ur' && notoArabic ? shapeUrduForPdf(text) : text);
  const align = lang === 'ur' ? 'right' : 'left';

  // Header Banner
  doc.rect(0, 0, doc.page.width, 96).fill('#144f3a');
  doc.fillColor('#f5eccb').font(headingFont).fontSize(17);
  const schoolName =
    lang === 'ur' && notoArabic
      ? shapeUrduForPdf(school.nameUr)
      : lang === 'kn' && notoKannada
        ? school.nameKn
        : school.nameEn;
  doc.text(schoolName, 42, 24, { width: doc.page.width - 84, align });

  doc.fillColor('#ffffff').font(activeFont).fontSize(12);
  doc.text(fmt(L.reportTitle), 42, 54, { width: doc.page.width - 84, align });

  doc.fillColor('#ecd799').font(notoSans ? 'BodyEn' : 'Helvetica').fontSize(9);
  doc.text(
    `DISE: ${school.diseCode} | Block: ${school.block} | Constituency: ${school.constituency} | Survey: ${school.surveyDate}`,
    42,
    74,
    { width: doc.page.width - 84, align: 'left' },
  );

  doc.y = 114;
  doc.fillColor('#111827');

  const drawSection = (title: string, rows: Array<[string, string]>) => {
    if (doc.y > 700) {
      doc.addPage();
      doc.y = 42;
    }
    doc.font(headingFont).fontSize(12).fillColor('#144f3a');
    doc.text(fmt(title), 42, doc.y, { width: doc.page.width - 84, align });
    doc
      .moveTo(42, doc.y + 2)
      .lineTo(doc.page.width - 42, doc.y + 2)
      .strokeColor('#d4a135')
      .lineWidth(1)
      .stroke();
    doc.moveDown(0.5);

    for (const [k, v] of rows) {
      if (doc.y > 755) {
        doc.addPage();
        doc.y = 42;
      }
      const startY = doc.y;
      doc.font(activeFont).fontSize(9.5).fillColor('#374151');
      if (lang === 'ur') {
        doc.text(fmt(v), 42, startY, { width: 230, align: 'left' });
        doc.text(fmt(k), 280, startY, { width: doc.page.width - 322, align: 'right' });
      } else {
        doc.text(fmt(k), 42, startY, { width: 260, align: 'left' });
        doc.font(notoSans ? 'BodyEn' : 'Helvetica').fillColor('#111827');
        doc.text(v, 310, startY, { width: doc.page.width - 352, align: 'right' });
      }
      doc.y = Math.max(doc.y, startY + 15);
    }
    doc.moveDown(0.6);
  };

  drawSection(L.schoolProfile, [
    [L.diseCode, school.diseCode],
    [L.block, `${school.block}, ${school.city}`],
    [L.constituency, school.constituency],
    [L.ward, school.ward],
    [L.headMaster, school.headMaster],
    [L.surveyDate, school.surveyDate],
    [L.landArea, school.landAreaAcres != null ? `${school.landAreaAcres} acres` : L.notRecorded],
  ]);

  drawSection(L.enrolmentTitle, [
    [L.boys, String(stats.boys)],
    [L.girls, String(stats.girls)],
    [L.totalStudents, String(stats.total)],
    [L.minority, `${stats.minority} (${stats.total > 0 ? Math.round((stats.minority / stats.total) * 100) : 0}%)`],
    [L.cwsn, String(stats.cwsn)],
    [L.studentTeacherRatio, derived.studentTeacherRatioFormatted],
    [L.girlsShare, `${derived.girlsSharePercent}%`],
  ]);

  drawSection(L.staffTitle, [
    [L.teachers, String(stats.teachers)],
    [L.sanctioned, String(stats.sanctionedPosts)],
    [L.vacant, String(stats.vacantPosts)],
    [L.guestTeachers, String(stats.contractGuestTeachers)],
  ]);

  drawSection(L.infraTitle, [
    [L.classrooms, `${stats.classroomsGood} / ${stats.classroomsTotal}`],
    [L.compoundWall, stats.compoundWall],
    [L.playground, stats.playground ? `${L.yes} (${stats.playgroundCondition})` : L.no],
    [L.computers, `${stats.computersFunctional} / ${stats.computersAvailable} (${derived.computersFunctionalPercent}%)`],
    [L.libraryBooks, stats.library ? `${stats.books.toLocaleString('en-IN')}` : L.no],
  ]);

  drawSection(L.facilitiesTitle, [
    [L.toilets, `${stats.boysToiletUnits} (${stats.boysToiletCondition}) / ${stats.girlsToiletUnits} (${stats.girlsToiletCondition})`],
    [L.handwash, stats.handwashFacility ? L.yes : L.no],
    [L.drinkingWater, `${stats.drinkingWaterSource} (${stats.regularAvailability ? L.yes : L.no})`],
    [L.electricity, stats.electricityConnection && stats.electricityFunctional ? L.yes : L.no],
    [L.smartClassroom, stats.smartClassroom && stats.projectorTv ? L.yes : L.no],
    [L.internet, stats.internet ? L.yes : L.no],
    [L.midDayMeal, stats.midDayMeal && stats.kitchenShed ? L.yes : L.no],
    [L.firstAid, stats.firstAidKit ? L.yes : L.no],
    [L.healthCheck, stats.healthCheckDone ? L.yes : L.no],
  ]);

  drawSection(L.schemesTitle, [
    ['Vidyagama / Bridge Course', stats.vidyagamaBridgeCourse ? L.yes : L.no],
    ['Samagra Shiksha Funds', stats.samagraShikshaFundsReceived ? L.yes : L.no],
    ['LAD Fund Works', stats.ladFundWorksDone ? L.yes : L.no],
  ]);

  // Footer
  doc.moveDown(0.5);
  doc.font(activeFont).fontSize(8.5).fillColor('#6b7280');
  doc.text(fmt(L.sourceFooter), 42, doc.y, { width: doc.page.width - 84, align });

  doc.end();
  return endPromise;
}
