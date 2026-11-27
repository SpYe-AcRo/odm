import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/lib/usePWAInstall';
import { useLang } from '@/lib/LanguageContext';

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = useLang();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-20 left-4 right-4 z-50 flex items-center justify-center md:bottom-4 md:left-auto md:right-4">
      <div className="flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
        <WifiOff className="h-3.5 w-3.5 flex-shrink-0" />
        <span>{t('pwa.offlineNotice')}</span>
      </div>
    </div>
  );
}
