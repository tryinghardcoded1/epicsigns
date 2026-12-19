import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#082E49] px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-[#38B9E9]/35"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#38B9E9] shrink-0" />
      <span>Offline mode · Local drafts remain editable. Quotes require connectivity.</span>
    </div>
  );
};
