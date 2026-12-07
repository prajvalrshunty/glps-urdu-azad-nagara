import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { DerivedMetrics, PublicSettings, School, Stats } from '../types';

interface SchoolContextValue {
  school: School | null;
  settings: PublicSettings | null;
  stats: Stats | null;
  derived: DerivedMetrics | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const SchoolContext = createContext<SchoolContextValue>({
  school: null,
  settings: null,
  stats: null,
  derived: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [school, setSchool] = useState<School | null>(null);
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [derived, setDerived] = useState<DerivedMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [schoolRes, statsRes, derivedRes] = await Promise.all([
        apiFetch<{ school: School; settings: PublicSettings }>('/api/v1/school'),
        apiFetch<{ stats: Stats }>('/api/v1/stats'),
        apiFetch<{ derived: DerivedMetrics }>('/api/v1/stats/derived'),
      ]);
      setSchool(schoolRes.school);
      setSettings(schoolRes.settings);
      setStats(statsRes.stats);
      setDerived(derivedRes.derived);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load school data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <SchoolContext.Provider
      value={{ school, settings, stats, derived, loading, error, refresh }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchoolData() {
  return useContext(SchoolContext);
}
