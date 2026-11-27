import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Car,
  FolderKanban,
  FileText,
  Globe,
  Settings,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';
import { useAuth } from '@/lib/AuthContext';
import { useTheme } from '@/lib/ThemeContext';
import type { Page } from '@/lib/types';
import PWAInstallButton from '@/components/PWAInstallButton';

type SidebarProps = {
  current: Page;
  onNavigate: (page: Page) => void;
};

export default function Sidebar({ current, onNavigate }: SidebarProps) {
  const { lang, setLang, t } = useLang();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const navItems: {
    id: Page;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: t('nav.dashboard'), shortLabel: t('nav.short.dashboard'), icon: LayoutDashboard },
    { id: 'mission-orders', label: t('nav.missionOrders'), shortLabel: t('nav.short.orders'), icon: ClipboardList },
    { id: 'employees', label: t('nav.employees'), shortLabel: t('nav.short.employees'), icon: Users },
    { id: 'vehicles', label: t('nav.vehicles'), shortLabel: t('nav.short.vehicles'), icon: Car },
    { id: 'projects', label: t('nav.projects'), shortLabel: t('nav.short.projects'), icon: FolderKanban },
  ];

  const mobileTabs: {
    id: Page;
    shortLabel: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    ...navItems,
    { id: 'settings', label: t('nav.settings'), shortLabel: t('nav.short.settings'), icon: Settings },
  ];

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex no-print fixed inset-y-0 left-0 w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('app.title')}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t('app.subtitle')}</span>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = current === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {item.label}
              </button>
            );
          })}

          {/* Settings nav */}
          <button
            onClick={() => onNavigate('settings')}
            className={`mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              current === 'settings'
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            <Settings
              className={`h-5 w-5 ${
                current === 'settings'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            />
            {t('nav.settings')}
          </button>
        </nav>

        {/* Install Android / PWA button (when installable) */}
        <div className="px-3 pb-2 empty:hidden">
          <PWAInstallButton variant="sidebar" />
        </div>

        {/* Theme & Language toggle */}
        <div className="space-y-2 border-t border-slate-200 px-3 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span className="flex items-center gap-2">
              {isDark ? (
                <Moon className="h-4 w-4 text-blue-400" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
              {isDark ? t('settings.darkMode') : t('settings.lightMode')}
            </span>
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                isDark ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  isDark ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
          </button>

          <div className="flex items-center gap-1 rounded-lg bg-slate-50 p-1 dark:bg-slate-800">
            <Globe className="ml-1.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <button
              onClick={() => setLang('en')}
              className={`flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('fr')}
              className={`flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                lang === 'fr'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              FR
            </button>
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-200 px-3 py-3 dark:border-slate-800">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
          >
            <LogOut className="h-5 w-5 text-slate-400 dark:text-slate-500" />
            {t('settings.logout')}
          </button>
        </div>

        <div className="border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <p className="text-xs text-slate-400 dark:text-slate-500">{t('app.footer')}</p>
        </div>
      </aside>

      {/* Mobile top header */}
      <header className="md:hidden no-print sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-600">
          <FileText className="h-4 w-4 text-white" />
        </div>
        <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">{t('app.title')}</span>
        <div className="ml-auto flex items-center gap-1.5">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            aria-label={isDark ? t('settings.lightMode') : t('settings.darkMode')}
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
          </button>
          <button
            onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
            className="flex h-9 items-center rounded-lg bg-slate-100 px-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {lang.toUpperCase()}
          </button>
          <button
            onClick={logout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            aria-label={t('settings.logout')}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Android / Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-6">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = current === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 active:bg-slate-100 dark:text-slate-400 dark:active:bg-slate-800'
                }`}
                aria-label={item.label}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400' : ''
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="truncate max-w-full leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
