import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Database, Download } from 'lucide-react';
import {
  BottomNavigation,
  type AppTab,
} from './components/layout/BottomNavigation';
import { AppLayout } from './components/layout/AppLayout';
import { mockReadings } from './data/mockReadings';
import { AuthScreen } from './features/auth/components/AuthScreen';
import {
  DashboardStats,
  DashboardSummary,
} from './features/dashboard/components/DashboardSummary';
import { FoodTagInsights } from './features/dashboard/components/FoodTagInsights';
import { GlucoseTrendChart } from './features/dashboard/components/GlucoseTrendChart';
import { MealContextInsights } from './features/dashboard/components/MealContextInsights';
import type { BloodSugarReading } from './features/readings/types';
import {
  createReading,
  deleteReading,
  fetchReadings,
  updateReading,
} from './features/readings/api';
import { ReadingControls } from './features/readings/components/ReadingControls';
import { ReadingForm } from './features/readings/components/ReadingForm';
import { ReadingList } from './features/readings/components/ReadingList';
import {
  defaultReadingFilters,
  getAvailableFoodTags,
  getFilteredAndSortedReadings,
} from './features/readings/utils';
import { SettingsPanel } from './features/settings/components/SettingsPanel';
import { supabase } from './lib/supabase';

const READINGS_STORAGE_KEY = 'blood-sugar-tracker-readings';
type StorageMode = 'demo' | 'supabase';

function loadSavedReadings() {
  const savedReadings = localStorage.getItem(READINGS_STORAGE_KEY);

  if (!savedReadings) {
    return mockReadings;
  }

  try {
    const parsedReadings = JSON.parse(savedReadings);
    return Array.isArray(parsedReadings)
      ? (parsedReadings as BloodSugarReading[])
      : mockReadings;
  } catch {
    return mockReadings;
  }
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  const [isReadingsLoading, setIsReadingsLoading] = useState(false);
  const [isImportingDemoData, setIsImportingDemoData] = useState(false);
  const [databaseError, setDatabaseError] = useState('');
  const [storageMode, setStorageMode] = useState<StorageMode>('demo');
  const [readings, setReadings] = useState<BloodSugarReading[]>(loadSavedReadings);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [filters, setFilters] = useState(defaultReadingFilters);
  const filteredReadings = getFilteredAndSortedReadings(readings, filters);
  const foodTagOptions = getAvailableFoodTags(readings);
  const hasActiveFilters = Object.entries(filters).some(
    ([filterName, filterValue]) =>
      filterValue !==
      defaultReadingFilters[filterName as keyof typeof defaultReadingFilters],
  );

  useEffect(() => {
    if (storageMode === 'demo' && !isSessionLoading) {
      localStorage.setItem(READINGS_STORAGE_KEY, JSON.stringify(readings));
    }
  }, [isSessionLoading, readings, storageMode]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setStorageMode(data.session ? 'supabase' : 'demo');
      if (!data.session) {
        setReadings(loadSavedReadings());
      }
      setIsSessionLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setStorageMode(currentSession ? 'supabase' : 'demo');
      if (!currentSession) {
        setReadings(loadSavedReadings());
      }
      setIsSessionLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      return;
    }

    const userId = session.user.id;

    async function loadUserReadings() {
      setIsReadingsLoading(true);
      setDatabaseError('');

      try {
        const savedReadings = await fetchReadings(userId);
        setReadings(savedReadings);
      } catch {
        setDatabaseError('We could not load your readings. Please try again.');
      } finally {
        setIsReadingsLoading(false);
      }
    }

    void loadUserReadings();
  }, [session]);

  async function handleAddReading(reading: BloodSugarReading) {
    setDatabaseError('');

    if (!session) {
      setReadings((currentReadings) => [reading, ...currentReadings]);
      return true;
    }

    try {
      const savedReading = await createReading(session.user.id, reading);
      setReadings((currentReadings) => [savedReading, ...currentReadings]);
      return true;
    } catch {
      setDatabaseError('We could not save this reading. Please try again.');
      return false;
    }
  }

  async function handleUpdateReading(updatedReading: BloodSugarReading) {
    setDatabaseError('');

    if (!session) {
      setReadings((currentReadings) =>
        currentReadings.map((reading) =>
          reading.id === updatedReading.id ? updatedReading : reading,
        ),
      );
      return true;
    }

    try {
      const savedReading = await updateReading(session.user.id, updatedReading);
      setReadings((currentReadings) =>
        currentReadings.map((reading) =>
          reading.id === savedReading.id ? savedReading : reading,
        ),
      );
      return true;
    } catch {
      setDatabaseError('We could not update this reading. Please try again.');
      return false;
    }
  }

  async function handleDeleteReading(readingId: string) {
    setDatabaseError('');

    if (!session) {
      setReadings((currentReadings) =>
        currentReadings.filter((reading) => reading.id !== readingId),
      );
      return;
    }

    try {
      await deleteReading(readingId);
      setReadings((currentReadings) =>
        currentReadings.filter((reading) => reading.id !== readingId),
      );
    } catch {
      setDatabaseError('We could not delete this reading. Please try again.');
    }
  }

  async function handleResetDemoData() {
    if (session) {
      setIsReadingsLoading(true);
      setDatabaseError('');

      try {
        const savedReadings = await fetchReadings(session.user.id);
        setReadings(savedReadings);
      } catch {
        setDatabaseError('We could not refresh your readings. Please try again.');
      } finally {
        setIsReadingsLoading(false);
      }

      return;
    }

    localStorage.removeItem(READINGS_STORAGE_KEY);
    setReadings(mockReadings);
  }

  async function handleImportDemoReadings() {
    if (!session || readings.length > 0) {
      return;
    }

    setIsImportingDemoData(true);
    setDatabaseError('');

    try {
      const importedReadings = await Promise.all(
        mockReadings.map((reading) => createReading(session.user.id, reading)),
      );

      setReadings(importedReadings);
    } catch {
      setDatabaseError('We could not import demo readings. Please try again.');
    } finally {
      setIsImportingDemoData(false);
    }
  }

  if (isSessionLoading) {
    return (
      <AppLayout>
        <section className="auth-card" aria-live="polite">
          <p className="eyebrow">Loading</p>
          <h1>GlucoFlow</h1>
          <p>Checking your session...</p>
        </section>
      </AppLayout>
    );
  }

  if (!session) {
    return (
      <AppLayout>
        <AuthScreen />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      navigation={
        <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      }
    >
      {databaseError ? (
        <p className="app-error" role="alert">
          {databaseError}
        </p>
      ) : null}

      {isReadingsLoading ? (
        <section className="loading-card" aria-live="polite">
          <Database aria-hidden="true" size={22} />
          <p className="eyebrow">Loading</p>
          <h2>Fetching readings</h2>
          <p>Your saved readings are loading from Supabase.</p>
        </section>
      ) : null}

      {!isReadingsLoading && readings.length === 0 ? (
        <section className="demo-import-card" aria-labelledby="demo-import-title">
          <div>
            <p className="eyebrow">Empty tracker</p>
            <h2 id="demo-import-title">Start with demo readings</h2>
            <p>
              Import sample readings to explore charts, filters, and insights with
              your signed-in account.
            </p>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={handleImportDemoReadings}
            disabled={isImportingDemoData}
          >
            <Download aria-hidden="true" size={17} />
            {isImportingDemoData ? 'Importing...' : 'Import demo readings'}
          </button>
        </section>
      ) : null}

      {!isReadingsLoading && activeTab === 'dashboard' ? (
        <>
          <DashboardSummary />
          <ReadingForm onAddReading={handleAddReading} />
          <DashboardStats readings={filteredReadings} />
          <GlucoseTrendChart readings={filteredReadings} />
        </>
      ) : null}

      {!isReadingsLoading && activeTab === 'history' ? (
        <>
          <ReadingControls
            filters={filters}
            foodTagOptions={foodTagOptions}
            onFiltersChange={setFilters}
          />
          <ReadingList
            readings={filteredReadings}
            hasActiveFilters={hasActiveFilters}
            onDeleteReading={handleDeleteReading}
            onUpdateReading={handleUpdateReading}
          />
        </>
      ) : null}

      {!isReadingsLoading && activeTab === 'insights' ? (
        <>
          <GlucoseTrendChart readings={filteredReadings} />
          <MealContextInsights readings={filteredReadings} />
          <FoodTagInsights readings={filteredReadings} />
        </>
      ) : null}

      {!isReadingsLoading && activeTab === 'settings' ? (
        <SettingsPanel
          user={session.user}
          readingsCount={readings.length}
          isImportingDemoData={isImportingDemoData}
          onRefreshData={handleResetDemoData}
          onImportDemoReadings={handleImportDemoReadings}
        />
      ) : null}
    </AppLayout>
  );
}

export default App;
