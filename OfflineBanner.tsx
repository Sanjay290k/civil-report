import React from 'react';
import { Card, CardContent } from './ui/card';
import { WifiOff, Wifi } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export function OfflineBanner() {
  const { isOnline } = usePWA();

  if (isOnline) {
    return null;
  }

  return (
    <Card className="fixed top-16 left-4 right-4 z-50 bg-yellow-50 border-yellow-200">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 text-yellow-800">
          <WifiOff className="h-4 w-4" />
          <span className="text-sm font-medium">You're offline</span>
          <span className="text-xs text-yellow-600">
            - Some features may be limited
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ConnectionStatus() {
  const { isOnline } = usePWA();

  return (
    <div className="flex items-center gap-1">
      {isOnline ? (
        <Wifi className="h-4 w-4 text-green-600" />
      ) : (
        <WifiOff className="h-4 w-4 text-red-600" />
      )}
      <span className="text-xs text-gray-600">
        {isOnline ? 'Online' : 'Offline'}
      </span>
    </div>
  );
}