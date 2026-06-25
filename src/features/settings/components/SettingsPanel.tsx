import type { User } from '@supabase/supabase-js';
import { Download, RefreshCw, LogOut } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { ThemeToggle } from '../../theme/components/ThemeToggle';

type SettingsPanelProps = {
  user: User;
  readingsCount: number;
  isImportingDemoData: boolean;
  onRefreshData: () => Promise<void>;
  onImportDemoReadings: () => Promise<void>;
};

export function SettingsPanel({
  user,
  readingsCount,
  isImportingDemoData,
  onRefreshData,
  onImportDemoReadings,
}: SettingsPanelProps) {
  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="section-heading">
        <p className="eyebrow">Preferences</p>
        <h2 id="settings-title">Settings</h2>
      </div>

      <div className="settings-card">
        <div>
          <p className="settings-card__label">Account</p>
          <h3>Signed in</h3>
          <p>{user.email}</p>
        </div>
        <button className="secondary-button" type="button" onClick={handleSignOut}>
          <LogOut aria-hidden="true" size={16} />
          <span>Sign out</span>
        </button>
      </div>

      <div className="settings-card">
        <div>
          <p className="settings-card__label">Appearance</p>
          <h3>Theme</h3>
          <p>Switch between light and dark mode while testing the design.</p>
        </div>
        <ThemeToggle variant="setting" />
      </div>

      <div className="settings-card">
        <div>
          <p className="settings-card__label">Data</p>
          <h3>Supabase readings</h3>
          <p>
            Refresh your saved readings or import sample data for this account.
          </p>
        </div>
        <div className="settings-actions">
          <button className="secondary-button" type="button" onClick={onRefreshData}>
            <RefreshCw aria-hidden="true" size={16} />
            <span>Refresh data</span>
          </button>
          {readingsCount === 0 ? (
            <button
              className="primary-button"
              type="button"
              onClick={onImportDemoReadings}
              disabled={isImportingDemoData}
            >
              <Download aria-hidden="true" size={17} />
              <span>
                {isImportingDemoData ? 'Importing...' : 'Import demo readings'}
              </span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="settings-card">
        <div>
          <p className="settings-card__label">About</p>
          <h3>GlucoFlow</h3>
          <p>Smarter glucose insights for tracking readings, food context, and trends.</p>
        </div>
      </div>
    </section>
  );
}
