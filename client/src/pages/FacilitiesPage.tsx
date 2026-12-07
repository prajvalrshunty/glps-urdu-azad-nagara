import {
  BookOpen,
  Building2,
  Computer,
  Droplets,
  Gamepad2,
  HeartPulse,
  MonitorPlay,
  Shield,
  Sun,
  Trees,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SeoHead } from '../components/SeoHead';
import { useSchoolData } from '../context/SchoolContext';

export default function FacilitiesPage() {
  const { t } = useTranslation();
  const { stats, loading } = useSchoolData();

  if (loading || !stats) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  const cards = [
    {
      title: t('facilities.items.classrooms'),
      status: `${stats.classroomsGood} / ${stats.classroomsTotal} ${t('common.good')}`,
      available: stats.classroomsTotal > 0,
      icon: Building2,
    },
    {
      title: t('facilities.items.compoundWall'),
      status: stats.compoundWall,
      available: stats.compoundWall !== 'None',
      icon: Shield,
    },
    {
      title: t('facilities.items.playground'),
      status: stats.playground ? `${t('common.available')} (${stats.playgroundCondition})` : t('common.notAvailable'),
      available: stats.playground,
      icon: Trees,
    },
    {
      title: t('facilities.items.boysToilets'),
      status: `${stats.boysToiletUnits} (${stats.boysToiletCondition})`,
      available: stats.boysToiletUnits > 0,
      icon: Shield,
    },
    {
      title: t('facilities.items.girlsToilets'),
      status: `${stats.girlsToiletUnits} (${stats.girlsToiletCondition})`,
      available: stats.girlsToiletUnits > 0,
      icon: Shield,
    },
    {
      title: t('facilities.items.handwash'),
      status: stats.handwashFacility ? t('common.available') : t('common.notAvailable'),
      available: stats.handwashFacility,
      icon: Droplets,
    },
    {
      title: t('facilities.items.water'),
      status: `${stats.drinkingWaterSource} • ${stats.regularAvailability ? t('common.available') : t('common.notAvailable')}`,
      available: stats.regularAvailability,
      icon: Droplets,
    },
    {
      title: t('facilities.items.purifier'),
      status: stats.purifierFilter ? t('common.available') : t('common.notAvailable'),
      available: stats.purifierFilter,
      icon: Droplets,
    },
    {
      title: t('facilities.items.electricity'),
      status: stats.electricityConnection && stats.electricityFunctional ? t('common.functional') : t('common.notAvailable'),
      available: stats.electricityConnection && stats.electricityFunctional,
      icon: Zap,
    },
    {
      title: t('facilities.items.solar'),
      status: stats.solar ? t('common.available') : t('common.notAvailable'),
      available: stats.solar,
      icon: Sun,
    },
    {
      title: t('facilities.items.computers'),
      status: `${stats.computersFunctional} / ${stats.computersAvailable} ${t('common.functional')}`,
      available: stats.computersAvailable > 0,
      icon: Computer,
    },
    {
      title: t('facilities.items.smartClass'),
      status: stats.smartClassroom && stats.projectorTv ? t('common.available') : t('common.notAvailable'),
      available: stats.smartClassroom && stats.projectorTv,
      icon: MonitorPlay,
    },
    {
      title: t('facilities.items.internet'),
      status: stats.internet ? t('common.available') : t('common.notAvailable'),
      available: stats.internet,
      icon: Wifi,
    },
    {
      title: t('facilities.items.library'),
      status: stats.library ? `${stats.books.toLocaleString('en-IN')} ${t('home.libraryBooks')}` : t('common.notAvailable'),
      available: stats.library,
      icon: BookOpen,
    },
    {
      title: t('facilities.items.mdm'),
      status: stats.midDayMeal && stats.kitchenShed ? t('common.available') : t('common.notAvailable'),
      available: stats.midDayMeal && stats.kitchenShed,
      icon: Utensils,
    },
    {
      title: t('facilities.items.sports'),
      status: stats.sportsEquipment && stats.indoorGames ? `${t('common.available')} (${stats.groundCondition})` : t('common.notAvailable'),
      available: stats.sportsEquipment,
      icon: Gamepad2,
    },
    {
      title: t('facilities.items.health'),
      status: stats.firstAidKit && stats.healthCheckDone ? t('common.available') : t('common.notAvailable'),
      available: stats.firstAidKit && stats.healthCheckDone,
      icon: HeartPulse,
    },
  ];

  return (
    <>
      <SeoHead title={t('facilities.title')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-primary-900 dark:text-gold-200">
          {t('facilities.title')}
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{t('facilities.subtitle')}</p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="card-hover group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 transition-colors duration-200 group-hover:bg-neutral-900 group-hover:text-gold-300 dark:bg-neutral-800 dark:text-gold-300 dark:group-hover:bg-gold-400 dark:group-hover:text-neutral-950">
                    <Icon className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      c.available
                        ? 'bg-primary-50 text-primary-800 dark:bg-primary-900/60 dark:text-primary-200'
                        : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                  {c.title}
                </h2>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
