import { useState } from 'react';
import { Smartphone, Download, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall } from '@/lib/usePWAInstall';
import { useLang } from '@/lib/LanguageContext';

type PWAInstallButtonProps = {
  variant?: 'sidebar' | 'header' | 'card';
};

export default function PWAInstallButton({ variant = 'sidebar' }: PWAInstallButtonProps) {
  const { t } = useLang();
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const handleAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  const guideModal = showGuide && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm dark:bg-black/70">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
              <Smartphone className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isIOS ? t('pwa.iosTitle') : t('pwa.androidTitle')}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t('common.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
          {isIOS ? (
            <>
              <li className="flex gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">1.</span>
                <span>{t('pwa.iosStep1')}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">2.</span>
                <span>{t('pwa.iosStep2')}</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">1.</span>
                <span>{t('pwa.androidStep1')}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">2.</span>
                <span>{t('pwa.androidStep2')}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">3.</span>
                <span>{t('pwa.androidStep3')}</span>
              </li>
            </>
          )}
        </ol>

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="btn-primary mt-5 w-full"
        >
          {t('common.close')}
        </button>
      </div>
    </div>
  );

  if (variant === 'card') {
    return (
      <>
        <div className="card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t('pwa.cardTitle')}</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {isInstalled ? t('pwa.installedDesc') : t('pwa.cardDesc')}
                </p>
              </div>
            </div>

            {isInstalled ? (
              <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800 sm:self-center">
                <CheckCircle2 className="h-4 w-4" />
                {t('pwa.installedBadge')}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleAction}
                className="btn-primary self-start sm:self-center"
              >
                <Download className="h-4 w-4" />
                {isInstallable ? t('pwa.installApp') : t('pwa.howToInstall')}
              </button>
            )}
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  // Hide compact/sidebar install buttons if already installed in standalone mode
  if (isInstalled) {
    return null;
  }

  // For header/sidebar, show directly when installable, or on mobile Android/iOS browsers
  if (!isInstallable && !isAndroid && !isIOS) {
    return null;
  }

  if (variant === 'header') {
    return (
      <>
        <button
          type="button"
          onClick={handleAction}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          aria-label={t('pwa.installApp')}
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t('pwa.installShort')}</span>
        </button>
        {guideModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleAction}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
      >
        <Download className="h-4 w-4" />
        {isInstallable ? t('pwa.installApp') : t('pwa.androidShort')}
      </button>
      {guideModal}
    </>
  );
}
