import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Layout } from '../components/Layout';
import { SchoolProvider } from '../context/SchoolContext';
import i18n from '../i18n';
import AdmissionsPage from '../pages/AdmissionsPage';
import ReportCardPage from '../pages/ReportCardPage';

const mockSchool = {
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
  type: 'Primary',
  medium: 'Urdu',
  buildingOwnership: 'Own',
  headMaster: 'Syed Mujeebulla',
  headMasterPhone: '9902218234',
  surveyDate: '2026-08-10',
  landAreaAcres: null,
  taglineEn: null,
  taglineUr: null,
  taglineKn: null,
  addressEn: 'Azad Nagara, Ward No. 6, Davanagere',
  addressUr: null,
  addressKn: null,
  mapLat: null,
  mapLng: null,
  logoUrl: null,
};

const mockStats = {
  id: 1,
  version: 1,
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
  updatedAt: '2026-08-10T00:00:00.000Z',
};

const mockDerived = {
  studentTeacherRatio: 25.3,
  studentTeacherRatioFormatted: '25.3:1',
  girlsSharePercent: 72.7,
  boysSharePercent: 27.3,
  computersFunctionalPercent: 90,
  classroomsGoodPercent: 85.7,
  unaccountedClassrooms: 2,
  landAreaRecorded: false,
};

describe('Client UI Components', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/api/v1/school')) {
          return new Response(
            JSON.stringify({
              school: mockSchool,
              settings: { showHmPhone: true, retentionMonths: 12 },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.includes('/api/v1/stats/derived')) {
          return new Response(JSON.stringify({ derived: mockDerived }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (url.includes('/api/v1/stats')) {
          return new Response(JSON.stringify({ stats: mockStats }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (url.includes('/api/v1/pages/admissions')) {
          return new Response(
            JSON.stringify({
              page: {
                id: 1,
                slug: 'admissions',
                status: 'PUBLISHED',
                titleEn: 'Admissions',
                contentEn: 'Placeholder info',
                isPlaceholder: true,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.includes('/api/v1/enquiries')) {
          return new Response(JSON.stringify({ message: 'Saved', id: 1 }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({}), { status: 200 });
      }),
    );
  });

  it('defaults to English LTR and switches between Urdu RTL and Kannada', async () => {
    const user = userEvent.setup();
    render(
      <HelmetProvider>
        <SchoolProvider>
          <MemoryRouter>
            <Layout>
              <div>Content</div>
            </Layout>
          </MemoryRouter>
        </SchoolProvider>
      </HelmetProvider>,
    );

    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('en');

    await user.click(screen.getByTestId('lang-btn-ur'));
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ur');

    await user.click(screen.getByTestId('lang-btn-kn'));
    expect(document.documentElement.dir).toBe('ltr');
    expect(document.documentElement.lang).toBe('kn');
  });

  it('renders School Report Card derived metrics accurately', async () => {
    await i18n.changeLanguage('en');
    render(
      <HelmetProvider>
        <SchoolProvider>
          <MemoryRouter>
            <ReportCardPage />
          </MemoryRouter>
        </SchoolProvider>
      </HelmetProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('25.3:1')).toBeInTheDocument();
    });
    expect(screen.getByText('72.7%')).toBeInTheDocument();
    expect(screen.getByText('18/20 (90%)')).toBeInTheDocument();
    expect(screen.getByText('12/14')).toBeInTheDocument();
  });

  it('submits a valid admission enquiry', async () => {
    await i18n.changeLanguage('en');
    const user = userEvent.setup();
    render(
      <HelmetProvider>
        <SchoolProvider>
          <MemoryRouter>
            <AdmissionsPage />
          </MemoryRouter>
        </SchoolProvider>
      </HelmetProvider>,
    );

    await user.type(screen.getByLabelText(/Parent \/ Guardian Name/i), 'Imran Khan');
    await user.type(screen.getByLabelText(/Phone Number/i), '9900112233');
    await user.type(screen.getByLabelText(/Child's Name/i), 'Ayaan');
    await user.click(screen.getByRole('button', { name: /Submit Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/recorded/i);
    });
  });
});
