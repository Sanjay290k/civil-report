import React from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { 
  MapPin, 
  Plus,
  BarChart3,
  FileText,
  Settings,
  Home
} from 'lucide-react';

interface MobileNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole?: string;
  issueCount?: number;
}

export function MobileNavigation({ activeTab, onTabChange, userRole, issueCount }: MobileNavigationProps) {
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: Home,
      color: activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'text-gray-600'
    },
    {
      id: 'report',
      label: 'Report',
      icon: Plus,
      color: activeTab === 'report' ? 'bg-blue-600 text-white' : 'text-gray-600'
    },
    {
      id: 'map',
      label: 'Map',
      icon: MapPin,
      color: activeTab === 'map' ? 'bg-blue-600 text-white' : 'text-gray-600'
    },
    {
      id: 'issues',
      label: 'Issues',
      icon: FileText,
      color: activeTab === 'issues' ? 'bg-blue-600 text-white' : 'text-gray-600',
      badge: issueCount
    }
  ];

  // Add admin tab for admin users
  if (userRole === 'admin') {
    navigationItems.push({
      id: 'admin',
      label: 'Admin',
      icon: Settings,
      color: activeTab === 'admin' ? 'bg-blue-600 text-white' : 'text-gray-600'
    });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 safe-area-bottom">
      <div className="flex justify-around items-center px-2 py-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center min-h-[60px] px-3 py-2 rounded-lg transition-all duration-200 ${item.color}`}
            >
              <div className="relative">
                <Icon className="h-5 w-5 mb-1" />
                {item.badge && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                  >
                    {item.badge}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
      
      {/* Safe area for devices with home indicator */}
      <div className="h-[env(safe-area-inset-bottom)] bg-white"></div>
    </nav>
  );
}

// Custom CSS for safe area support
export const mobileNavigationStyles = `
  .safe-area-bottom {
    padding-bottom: env(safe-area-inset-bottom);
  }
  
  @media (max-width: 768px) {
    body {
      padding-bottom: calc(70px + env(safe-area-inset-bottom));
    }
  }
`;