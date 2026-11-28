import React, { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import {
  User,
  Shield,
  Database,
  Download,
  Upload,
  ChevronRight,
  HardDrive,
  Sun,
  Moon,
  Monitor,
  Cloud,
  RefreshCw,
  Volume2,
  Keyboard,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { syncEngine } from '../../services/syncEngine';
import { SyncProvider, UserSettings } from '../../types';

type SettingsSection = 'profile' | 'security' | 'sync' | 'storage' | 'shortcuts';

const HOME_SECTION_LABELS: { key: keyof UserSettings['homeSections']; label: string }[] = [
  { key: 'tasks', label: "Today's tasks" },
  { key: 'schedule', label: "Today's schedule" },
  { key: 'habits', label: 'Habits strip' },
  { key: 'goals', label: 'Active goals' },
  { key: 'dailyLog', label: 'Daily log & reflection' },
];

export const SettingsView: React.FC = () => {
  const {
    userSettings,
    updateUserSettings,
    resetToSeedData,
    importDataJSON,
    syncStatus,
    syncError,
    triggerSyncNow,
  } = useStore();

  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');

  // Personalization State
  const [userName, setUserName] = useState(userSettings.userName);
  const [greeting, setGreeting] = useState(userSettings.greeting);
  const [soundEnabled, setSoundEnabled] = useState(userSettings.soundEnabled !== false);
  const [focusMins, setFocusMins] = useState(userSettings.focusDefaults?.focusMinutes ?? 25);
  const [breakMins, setBreakMins] = useState(userSettings.focusDefaults?.breakMinutes ?? 5);

  // Security State
  const [pinCode, setPinCode] = useState(userSettings.pinCode || '');
  const [pinEnabled, setPinEnabled] = useState(Boolean(userSettings.pinEnabled));

  // Sync State
  const existingSync = userSettings.syncSettings || { provider: 'disabled' as SyncProvider, autoSync: false };
  const [syncProvider, setSyncProvider] = useState<SyncProvider>(existingSync.provider || 'disabled');
  const [remoteUrl, setRemoteUrl] = useState(existingSync.remoteUrl || 'http://localhost:3002/api/sync');
  const [secretToken, setSecretToken] = useState(existingSync.secretToken || 'mosaic-secret-key-123');
  const [autoSync, setAutoSync] = useState(Boolean(existingSync.autoSync));
  const [isTestingSync, setIsTestingSync] = useState(false);

  const homeSections = userSettings.homeSections || {
    schedule: true,
    tasks: true,
    habits: true,
    goals: true,
    dailyLog: true,
  };

  // Save Settings Handlers
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserSettings({
      userName,
      greeting,
      soundEnabled,
      focusDefaults: {
        focusMinutes: Math.max(5, Math.min(180, Number(focusMins) || 25)),
        breakMinutes: Math.max(1, Math.min(60, Number(breakMins) || 5)),
      },
    });
    toast.success('Profile and workspace preferences saved.');
  };

  const handleToggleHomeSection = (key: keyof UserSettings['homeSections']) => {
    updateUserSettings({
      homeSections: {
        ...homeSections,
        [key]: !homeSections[key],
      },
    });
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinEnabled && !/^\d{4}$/.test(pinCode || userSettings.pinCode || '')) {
      toast.error('Please enter a 4-digit numeric passcode.');
      return;
    }
    updateUserSettings({
      pinEnabled,
      pinCode: pinCode || userSettings.pinCode,
    });
    toast.success('Security settings saved.');
  };

  const handleSaveSync = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserSettings({
      syncSettings: {
        ...(userSettings.syncSettings || { provider: 'disabled', autoSync: false }),
        provider: syncProvider,
        remoteUrl: remoteUrl.trim(),
        secretToken: secretToken.trim(),
        autoSync,
      },
    });
    toast.success('Sync settings saved.');
  };

  const handleTestConnection = async () => {
    setIsTestingSync(true);
    const res = await syncEngine.testConnection({
      provider: syncProvider,
      remoteUrl: remoteUrl.trim(),
      secretToken: secretToken.trim(),
      autoSync,
    });
    setIsTestingSync(false);
    if (res.success) {
      toast.success(`Sync server reachable (${res.latencyMs ?? 0} ms)`);
    } else {
      toast.error(res.error || 'Could not reach sync server');
    }
  };

  // Export & Import JSON
  const handleExportData = () => {
    const stateStr = localStorage.getItem('mosaic-lifeos-store');
    if (!stateStr) return;
    const blob = new Blob([stateStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mosaic-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workspace backup exported.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importDataJSON(content);
        if (ok) {
          toast.success('Backup restored successfully! Reloading...');
          setTimeout(() => window.location.reload(), 600);
        } else {
          toast.error('Invalid JSON file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  // Database Reset
  const handleWipeDatabase = async () => {
    const isConfirmed = window.confirm('Are you sure you want to RESET your local database? All local data will be restored to default seed state.');
    if (!isConfirmed) return;

    try {
      resetToSeedData();
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {
      console.error(e);
    }

    setTimeout(() => {
      window.location.href = window.location.pathname;
    }, 150);
  };

  const navItems: { id: SettingsSection; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile & Workspace', icon: <User className="w-4 h-4" /> },
    { id: 'security', label: 'Security & Passcode', icon: <Shield className="w-4 h-4" /> },
    { id: 'sync', label: 'Multi-Device Sync', icon: <Cloud className="w-4 h-4" /> },
    { id: 'storage', label: 'Local Storage & Backup', icon: <Database className="w-4 h-4" /> },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: <Keyboard className="w-4 h-4" /> },
  ];

  const themeOptions: { value: 'light' | 'dark' | 'system'; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
    { value: 'system', label: 'System', icon: <Monitor className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="border-b border-warm-border dark:border-warm-border-dark pb-6 flex items-center justify-between">
        <div>
          <div className="text-xs text-sage-600 dark:text-sage-400 font-semibold mb-1">
            System &amp; Personalization
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary-text dark:text-primary-text-dark tracking-tight">
            Settings
          </h1>
        </div>
      </div>

      {/* Navigation Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

        {/* Left Navigation Menu */}
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-quiet ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark hover:bg-warm-card dark:hover:bg-warm-card-dark'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="settings-tab-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-sage-500 shadow-xs"
                  />
                )}
                <div className="relative z-10 flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <ChevronRight className={`relative z-10 w-3.5 h-3.5 opacity-70 ${isActive ? 'block' : 'hidden'}`} />
              </button>
            );
          })}
        </div>

        {/* Right Content Panel */}
        <div className="md:col-span-3">

          {/* SECTION 1: Profile & Workspace */}
          {activeSection === 'profile' && (
            <form onSubmit={handleSaveProfile} className="rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-6 space-y-6 shadow-xs animate-in fade-in duration-150">
              <div className="border-b border-warm-border dark:border-warm-border-dark pb-3">
                <h3 className="font-serif text-base font-bold text-primary-text dark:text-primary-text-dark">Profile &amp; Workspace</h3>
                <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Personalize your display identity, appearance, audio chimes, and home modules</p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Display Name</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Shown in header greeting and welcome banner</div>
                  </div>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full sm:w-56 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Greeting Prompt</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Custom greeting (e.g. Welcome, Peace, or leave empty for time-based)</div>
                  </div>
                  <input
                    type="text"
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    placeholder="Auto (time-based)"
                    className="w-full sm:w-56 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Appearance</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Choose your workspace color theme</div>
                  </div>
                  <div className="flex items-center p-1 bg-warm-subtle dark:bg-warm-subtle-dark rounded-xl border border-warm-border dark:border-warm-border-dark self-start sm:self-auto">
                    {themeOptions.map((opt) => {
                      const isSelected = userSettings.theme === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateUserSettings({ theme: opt.value })}
                          className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-quiet ${
                            isSelected
                              ? 'text-sage-600 dark:text-sage-300 font-semibold'
                              : 'text-primary-secondary dark:text-primary-secondary-dark hover:text-primary-text dark:hover:text-primary-text-dark'
                          }`}
                        >
                          {isSelected && (
                            <motion.div
                              layoutId="settings-theme-pill"
                              transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                              className="absolute inset-0 rounded-lg bg-warm-card dark:bg-warm-card-dark shadow-subtle"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1.5">
                            {opt.icon}
                            <span>{opt.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Audio Chimes */}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div className="flex items-center gap-2.5">
                    <Volume2 className="w-4 h-4 text-sage-500 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Completion Chimes</div>
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Subtle Web Audio feedback on tasks, habits, goals, and focus blocks</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={(e) => setSoundEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-warm-border peer-focus:outline-none rounded-full peer dark:bg-warm-border-dark peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-warm-border dark:after:border-warm-border-dark after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sage-500"></div>
                  </label>
                </div>

                {/* Focus Defaults */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Focus Studio Defaults</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Default focus &amp; break block durations (minutes)</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <label className="flex items-center gap-1.5 text-primary-secondary dark:text-primary-secondary-dark">
                      <span>Focus</span>
                      <input
                        type="number"
                        min={5}
                        max={180}
                        value={focusMins}
                        onChange={(e) => setFocusMins(Number(e.target.value))}
                        className="w-16 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2 py-1 text-xs tabular-nums text-primary-text dark:text-primary-text-dark"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 text-primary-secondary dark:text-primary-secondary-dark">
                      <span>Break</span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={breakMins}
                        onChange={(e) => setBreakMins(Number(e.target.value))}
                        className="w-16 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-2 py-1 text-xs tabular-nums text-primary-text dark:text-primary-text-dark"
                      />
                    </label>
                  </div>
                </div>

                {/* Home Dashboard Sections */}
                <div className="p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark space-y-2.5">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Home Dashboard Modules</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Toggle which sections appear on your Home screen</div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {HOME_SECTION_LABELS.map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-warm-card dark:bg-warm-card-dark border border-warm-border/70 dark:border-warm-border-dark text-xs cursor-pointer"
                      >
                        <span className="text-primary-text dark:text-primary-text-dark">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={homeSections[item.key]}
                          onChange={() => handleToggleHomeSection(item.key)}
                          className="rounded accent-sage-500"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-bold shadow-xs transition-all"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}

          {/* SECTION 2: Security & PIN */}
          {activeSection === 'security' && (
            <form onSubmit={handleSaveSecurity} className="rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-6 space-y-6 shadow-xs animate-in fade-in duration-150">
              <div className="border-b border-warm-border dark:border-warm-border-dark pb-3">
                <h3 className="font-serif text-base font-bold text-primary-text dark:text-primary-text-dark">Security &amp; App Lock</h3>
                <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Protect your workspace with a 4-digit passcode</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Require PIN Lock on Launch</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Prompt for a 4-digit PIN whenever Mosaic opens</div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinEnabled}
                      onChange={(e) => setPinEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-warm-border peer-focus:outline-none rounded-full peer dark:bg-warm-border-dark peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-warm-border dark:after:border-warm-border-dark after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sage-500"></div>
                  </label>
                </div>

                {pinEnabled && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark animate-in fade-in">
                    <div>
                      <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Set 4-Digit Security Passcode</div>
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Enter your private 4-digit passcode</div>
                    </div>
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="e.g. 1234"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full sm:w-36 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs font-mono tabular-nums tracking-widest text-primary-text dark:text-primary-text-dark focus:outline-none focus:border-sage-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-bold shadow-xs transition-all"
                >
                  Save Security Settings
                </button>
              </div>
            </form>
          )}

          {/* SECTION 3: Multi-Device Sync */}
          {activeSection === 'sync' && (
            <form onSubmit={handleSaveSync} className="rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-6 space-y-6 shadow-xs animate-in fade-in duration-150">
              <div className="border-b border-warm-border dark:border-warm-border-dark pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-primary-text dark:text-primary-text-dark">Multi-Device Sync</h3>
                  <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Optional self-hosted sync server or local snapshot folder</p>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-warm-subtle dark:bg-warm-subtle-dark border border-warm-border dark:border-warm-border-dark capitalize text-primary-secondary dark:text-primary-secondary-dark">
                  {syncStatus}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                  <div>
                    <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Sync Provider</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Keep everything strictly offline or sync with your own server</div>
                  </div>
                  <select
                    value={syncProvider}
                    onChange={(e) => setSyncProvider(e.target.value as SyncProvider)}
                    aria-label="Sync provider"
                    className="w-full sm:w-56 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs text-primary-text dark:text-primary-text-dark"
                  >
                    <option value="disabled">Disabled (Local Only)</option>
                    <option value="remote_api">Self-Hosted Sync Server</option>
                    <option value="local_folder">JSON Snapshot Export</option>
                  </select>
                </div>

                {syncProvider === 'remote_api' && (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                      <div>
                        <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Sync Server URL</div>
                        <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Run <code className="font-mono">node server/sync-server.cjs</code></div>
                      </div>
                      <input
                        type="url"
                        value={remoteUrl}
                        onChange={(e) => setRemoteUrl(e.target.value)}
                        placeholder="http://localhost:3002/api/sync"
                        className="w-full sm:w-64 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs font-mono text-primary-text dark:text-primary-text-dark"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                      <div>
                        <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Bearer Secret Token</div>
                        <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Matches <code className="font-mono">SECRET_TOKEN</code> on your server</div>
                      </div>
                      <input
                        type="password"
                        value={secretToken}
                        onChange={(e) => setSecretToken(e.target.value)}
                        className="w-full sm:w-64 bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark rounded-lg px-3 py-1.5 text-xs font-mono text-primary-text dark:text-primary-text-dark"
                      />
                    </div>
                  </>
                )}

                {syncProvider !== 'disabled' && (
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark">
                    <div>
                      <div className="text-xs font-bold text-primary-text dark:text-primary-text-dark">Auto-Sync on Changes</div>
                      <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Debounced sync whenever state updates</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoSync}
                        onChange={(e) => setAutoSync(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-warm-border peer-focus:outline-none rounded-full peer dark:bg-warm-border-dark peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-warm-border dark:after:border-warm-border-dark after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sage-500"></div>
                    </label>
                  </div>
                )}

                {syncError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300">
                    {syncError}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  {syncProvider === 'remote_api' && (
                    <button
                      type="button"
                      disabled={isTestingSync}
                      onClick={handleTestConnection}
                      className="px-3.5 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs font-medium text-primary-text dark:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                    >
                      {isTestingSync ? 'Testing...' : 'Test Connection'}
                    </button>
                  )}
                  {syncProvider !== 'disabled' && (
                    <button
                      type="button"
                      onClick={() => triggerSyncNow()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-warm-border dark:border-warm-border-dark text-xs font-medium text-primary-text dark:text-primary-text-dark hover:bg-warm-subtle dark:hover:bg-warm-subtle-dark transition-quiet"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sync Now</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sage-500 hover:bg-sage-600 text-white text-xs font-bold shadow-xs transition-all"
                >
                  Save Sync Settings
                </button>
              </div>
            </form>
          )}

          {/* SECTION 4: Storage & Backup */}
          {activeSection === 'storage' && (
            <div className="rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-6 space-y-6 shadow-xs animate-in fade-in duration-150">
              <div className="border-b border-warm-border dark:border-warm-border-dark pb-3">
                <h3 className="font-serif text-base font-bold text-primary-text dark:text-primary-text-dark">Local-First Storage &amp; Backup</h3>
                <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Your data is stored 100% locally on your device in SQLite &amp; IndexedDB</p>
              </div>

              <div className="space-y-4">
                {/* Mode Indicator */}
                <div className="p-4 rounded-xl bg-sage-500/10 border border-sage-500/20 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sage-700 dark:text-sage-300">
                    <HardDrive className="w-4 h-4 text-sage-500" />
                    100% Local-First Engine Active
                  </div>
                  <p className="text-xs text-primary-text dark:text-primary-text-dark">
                    Tasks, journal entries, habits, daily reflections, and goals remain completely on your local device.
                  </p>
                </div>

                {/* Backup Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <button
                    onClick={handleExportData}
                    className="p-4 rounded-xl border border-warm-border dark:border-warm-border-dark bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 hover:border-sage-500/40 text-left transition-quiet space-y-2 group"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-primary-text dark:text-primary-text-dark group-hover:text-sage-600 dark:group-hover:text-sage-300">
                      <Download className="w-4 h-4 text-sage-500" />
                      <span>Export JSON Snapshot</span>
                    </div>
                    <p className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                      Download a 1-click full workspace backup file to your computer.
                    </p>
                  </button>

                  <label className="p-4 rounded-xl border border-warm-border dark:border-warm-border-dark bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 hover:border-sage-500/40 text-left transition-quiet space-y-2 cursor-pointer group">
                    <div className="flex items-center gap-2 text-xs font-bold text-primary-text dark:text-primary-text-dark group-hover:text-sage-600 dark:group-hover:text-sage-300">
                      <Upload className="w-4 h-4 text-sage-500" />
                      <span>Restore JSON Backup</span>
                    </div>
                    <p className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">
                      Import a previously exported JSON backup file.
                    </p>
                    <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                  </label>
                </div>

                {/* Reset Section */}
                <div className="pt-6 border-t border-warm-border dark:border-warm-border-dark/60 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-red-500">Reset Local Database</div>
                    <div className="text-[11px] text-primary-secondary dark:text-primary-secondary-dark">Restore workspace to initial clean state</div>
                  </div>
                  <button
                    onClick={handleWipeDatabase}
                    className="px-4 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 text-xs font-medium transition-quiet"
                  >
                    Reset Workspace
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: Keyboard Shortcuts */}
          {activeSection === 'shortcuts' && (
            <div className="rounded-2xl border border-warm-border dark:border-warm-border-dark bg-warm-card dark:bg-warm-card-dark p-6 space-y-5 shadow-xs animate-in fade-in duration-150">
              <div className="border-b border-warm-border dark:border-warm-border-dark pb-3">
                <h3 className="font-serif text-base font-bold text-primary-text dark:text-primary-text-dark">Keyboard Shortcuts</h3>
                <p className="text-xs text-primary-secondary dark:text-primary-secondary-dark">Navigate and capture without leaving the keyboard</p>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  { keys: 'Ctrl / ⌘ + K', desc: 'Open Global Search & Command Palette (and quick-create tasks)' },
                  { keys: 'Ctrl / ⌘ + Shift + C', desc: 'Open Quick Capture Modal from anywhere' },
                  { keys: 'Ctrl / ⌘ + Shift + F', desc: 'Jump directly to Focus Studio' },
                  { keys: 'Esc', desc: 'Close active modal or command palette' },
                ].map((item) => (
                  <div
                    key={item.keys}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl bg-warm-subtle/50 dark:bg-warm-subtle-dark/50 border border-warm-border dark:border-warm-border-dark"
                  >
                    <span className="text-primary-text dark:text-primary-text-dark">{item.desc}</span>
                    <kbd className="px-2 py-1 rounded-lg bg-warm-card dark:bg-warm-card-dark border border-warm-border dark:border-warm-border-dark font-mono text-[11px] text-sage-700 dark:text-sage-300 shrink-0">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
