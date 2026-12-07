import React, { useEffect, useState } from 'react';
import { ApiError, apiFetch } from '../../lib/api';
import { useSchoolData } from '../../context/SchoolContext';
import type { School, Stats } from '../../types';

export default function AdminSchoolStatsPage() {
  const { refresh } = useSchoolData();
  const [school, setSchool] = useState<School | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [history, setHistory] = useState<Stats[]>([]);
  const [changeReason, setChangeReason] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    const [sc, st, hi] = await Promise.all([
      apiFetch<{ school: School }>('/api/v1/admin/school'),
      apiFetch<{ stats: Stats }>('/api/v1/stats'),
      apiFetch<{ items: Stats[] }>('/api/v1/admin/stats/history'),
    ]);
    setSchool(sc.school);
    setStats(st.stats);
    setHistory(hi.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !school) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'logos');
    try {
      const res = await apiFetch<{ url: string }>('/api/v1/admin/upload/image', {
        method: 'POST',
        body: fd,
      });
      setSchool({ ...school, logoUrl: res.url });
      setMsg('Logo uploaded — click Save School Profile to apply.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Logo upload failed');
    }
  };

  const saveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!school) return;
    setMsg('');
    setErr('');
    try {
      await apiFetch('/api/v1/admin/school', {
        method: 'PUT',
        body: JSON.stringify({
          nameEn: school.nameEn,
          nameUr: school.nameUr,
          nameKn: school.nameKn,
          shortName: school.shortName,
          headMaster: school.headMaster,
          headMasterPhone: school.headMasterPhone || '',
          landAreaAcres: school.landAreaAcres,
          taglineEn: school.taglineEn,
          taglineUr: school.taglineUr,
          taglineKn: school.taglineKn,
          addressEn: school.addressEn,
          addressUr: school.addressUr,
          addressKn: school.addressKn,
          mapLat: school.mapLat,
          mapLng: school.mapLng,
          logoUrl: school.logoUrl,
        }),
      });
      await refresh();
      setMsg('School profile updated successfully.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to save school profile');
    }
  };

  const saveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stats) return;
    setMsg('');
    setErr('');

    if (stats.boys + stats.girls !== stats.total) {
      setErr(`Enrolment check failed: Boys (${stats.boys}) + Girls (${stats.girls}) must equal Total (${stats.total}).`);
      return;
    }
    if (stats.teachers + stats.vacantPosts !== stats.sanctionedPosts) {
      setErr(`Staff check failed: Teachers (${stats.teachers}) + Vacant (${stats.vacantPosts}) must equal Sanctioned (${stats.sanctionedPosts}).`);
      return;
    }

    try {
      await apiFetch('/api/v1/admin/stats', {
        method: 'PUT',
        body: JSON.stringify({
          ...stats,
          changeReason: changeReason.trim() || 'Updated via Admin Panel',
        }),
      });
      setChangeReason('');
      await Promise.all([load(), refresh()]);
      setMsg('Statistics saved as new version.');
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : 'Failed to save statistics');
    }
  };

  if (!school || !stats) return <p>Loading...</p>;

  const numInput = (label: string, key: keyof Stats) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
        {label}
      </label>
      <input
        type="number"
        min={0}
        value={Number(stats[key] ?? 0)}
        onChange={(e) => setStats({ ...stats, [key]: Number(e.target.value) })}
        className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-primary-700 dark:bg-surface-dark"
      />
    </div>
  );

  const boolInput = (label: string, key: keyof Stats) => (
    <label className="flex items-center gap-2 rounded-lg border border-gray-200 p-2.5 text-sm dark:border-primary-800">
      <input
        type="checkbox"
        checked={Boolean(stats[key])}
        onChange={(e) => setStats({ ...stats, [key]: e.target.checked })}
      />
      <span>{label}</span>
    </label>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-primary-900 dark:text-gold-200">
        School Profile &amp; Statistics
      </h1>

      {msg && <div className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{msg}</div>}
      {err && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      {/* School Profile Form */}
      <form
        onSubmit={saveSchool}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
      >
        <h2 className="text-lg font-bold">School Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Head Master</label>
            <input
              value={school.headMaster}
              onChange={(e) => setSchool({ ...school, headMaster: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Head Master Phone</label>
            <input
              value={school.headMasterPhone || ''}
              onChange={(e) => setSchool({ ...school, headMasterPhone: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Land Area (Acres, blank if unknown)</label>
            <input
              type="number"
              step="0.01"
              value={school.landAreaAcres ?? ''}
              onChange={(e) =>
                setSchool({
                  ...school,
                  landAreaAcres: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">School Logo Upload</label>
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="mt-1 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold">Map Latitude</label>
            <input
              type="number"
              step="0.000001"
              value={school.mapLat ?? ''}
              onChange={(e) =>
                setSchool({
                  ...school,
                  mapLat: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Map Longitude</label>
            <input
              type="number"
              step="0.000001"
              value={school.mapLng ?? ''}
              onChange={(e) =>
                setSchool({
                  ...school,
                  mapLng: e.target.value === '' ? null : Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Address (English)</label>
            <input
              value={school.addressEn || ''}
              onChange={(e) => setSchool({ ...school, addressEn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Address (Urdu)</label>
            <input
              dir="rtl"
              value={school.addressUr || ''}
              onChange={(e) => setSchool({ ...school, addressUr: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Address (Kannada)</label>
            <input
              value={school.addressKn || ''}
              onChange={(e) => setSchool({ ...school, addressKn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Tagline (English)</label>
            <input
              value={school.taglineEn || ''}
              onChange={(e) => setSchool({ ...school, taglineEn: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Tagline (Urdu)</label>
            <input
              dir="rtl"
              value={school.taglineUr || ''}
              onChange={(e) => setSchool({ ...school, taglineUr: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
        >
          Save School Profile
        </button>
      </form>

      {/* Statistics Form */}
      <form
        onSubmit={saveStats}
        className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">School Statistics (Version {stats.version})</h2>
          <span className="text-xs text-gray-500">
            Validates Boys+Girls=Total &amp; Teachers+Vacant=Sanctioned
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {numInput('Boys', 'boys')}
          {numInput('Girls', 'girls')}
          {numInput('Total Students', 'total')}
          {numInput('Minority', 'minority')}
          {numInput('CWSN', 'cwsn')}
          {numInput('SC', 'sc')}
          {numInput('ST', 'st')}
          {numInput('OBC', 'obc')}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {numInput('Teachers', 'teachers')}
          {numInput('Sanctioned Posts', 'sanctionedPosts')}
          {numInput('Vacant Posts', 'vacantPosts')}
          {numInput('Guest/Contract Teachers', 'contractGuestTeachers')}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {numInput('Classrooms Total', 'classroomsTotal')}
          {numInput('Classrooms Good', 'classroomsGood')}
          {numInput('Minor Repair', 'minorRepair')}
          {numInput('Major Repair', 'majorRepair')}
          {numInput('Additional Rooms Req.', 'additionalRoomsRequired')}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {numInput('Computers Available', 'computersAvailable')}
          {numInput('Computers Functional', 'computersFunctional')}
          {numInput('Library Books', 'books')}
          <div>
            <label className="block text-xs font-semibold">Compound Wall</label>
            <select
              value={stats.compoundWall}
              onChange={(e) => setStats({ ...stats, compoundWall: e.target.value })}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-primary-700 dark:bg-surface-dark"
            >
              <option value="Full">Full</option>
              <option value="Partial">Partial</option>
              <option value="None">None</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {boolInput('Playground', 'playground')}
          {boolInput('Separate Staff Toilet', 'separateStaffToilet')}
          {boolInput('Handwash Facility', 'handwashFacility')}
          {boolInput('Water Regular Availability', 'regularAvailability')}
          {boolInput('Water Purifier', 'purifierFilter')}
          {boolInput('Electricity Functional', 'electricityFunctional')}
          {boolInput('Solar Power', 'solar')}
          {boolInput('Internet', 'internet')}
          {boolInput('Smart Classroom', 'smartClassroom')}
          {boolInput('Projector / TV', 'projectorTv')}
          {boolInput('Library', 'library')}
          {boolInput('Mid-Day Meal', 'midDayMeal')}
          {boolInput('Kitchen Shed', 'kitchenShed')}
          {boolInput('Cook Available', 'cookAvailable')}
          {boolInput('First Aid Kit', 'firstAidKit')}
          {boolInput('Health Check Done', 'healthCheckDone')}
        </div>

        <div>
          <label className="block text-xs font-semibold">Change Reason (Audit Trail)</label>
          <input
            value={changeReason}
            onChange={(e) => setChangeReason(e.target.value)}
            placeholder="e.g., Updated after annual inspection"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm dark:bg-surface-dark"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
        >
          Save Statistics (New Version)
        </button>
      </form>

      {/* Version History */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-primary-800/40 dark:bg-surface-darkCard">
        <h2 className="text-lg font-bold">Stats Version History</h2>
        <div className="mt-3 space-y-2 text-sm">
          {history.map((h) => (
            <div key={h.id} className="flex flex-wrap justify-between rounded-lg bg-surface-light p-3 dark:bg-surface-dark">
              <span>
                <strong>v{h.version}</strong> — Total Students: {h.total}, Teachers: {h.teachers}
              </span>
              <span className="text-xs text-gray-500">
                {new Date(h.updatedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
