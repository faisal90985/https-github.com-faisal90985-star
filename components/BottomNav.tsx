
import React from 'react';
import { Tab } from '../types';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const navItems = [
  { id: Tab.VillaLocator, icon: '🏠', label: 'Locator' },
  { id: Tab.Advertisements, icon: '📢', label: 'Ads' },
  { id: Tab.Management, icon: '🏢', label: 'Mgmt' },
  { id: Tab.Complaints, icon: '📝', label: 'Complaints' },
  { id: Tab.Emergency, icon: '🚨', label: 'Emergency' },
  { id: Tab.Admin, icon: '⚙️', label: 'Admin' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white flex justify-around p-2 shadow-[0_-2px_10px_rgba(0,0,0,0.1)] z-50 md:hidden">
      {navItems.map((item) => (
        <a
          key={item.id}
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab(item.id);
          }}
          className={`flex flex-col items-center text-xs p-1 rounded-md transition-colors duration-200 ${
            activeTab === item.id ? 'text-primary' : 'text-gray-600'
          }`}
        >
          <span className="text-2xl mb-1">{item.icon}</span>
          <span>{item.label}</span>
        </a>
      ))}
    </nav>
  );
};
