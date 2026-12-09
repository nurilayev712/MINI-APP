import React from 'react';
import { LayoutDashboard, Gift, Megaphone, ShieldAlert, BarChart3, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '../hooks/useI18n';

export function TabBar({ activeTab, allowedTabs, onChangeTab, haptic }) {
  const { t } = useI18n();

  const allTabs = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { id: 'giveaways', label: t('navGiveaways'), icon: Gift },
    { id: 'announcements', label: t('navAnnouncements'), icon: Megaphone },
    { id: 'moderation', label: t('navModeration'), icon: ShieldAlert },
    { id: 'analytics', label: t('navAnalytics'), icon: BarChart3 },
    { id: 'settings', label: t('navSettings'), icon: Settings },
  ];

  const tabs = allowedTabs ? allTabs.filter(tab => allowedTabs.includes(tab.id)) : allTabs;

  const handleSelect = (tabId) => {
    haptic?.selection();
    onChangeTab(tabId);
  };

  return (
    <nav
      aria-label="Asosiy navigatsiya"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#11151C]/95 backdrop-blur-md border-t border-[#2A3341] px-1 py-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto gap-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelect(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl min-w-0 flex-1 select-none focus-ring"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-[#4FD1C5]/15 rounded-xl"
                  transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                />
              )}
              <Icon
                className={`w-[19px] h-[19px] relative z-10 transition-colors ${
                  isActive ? 'text-[#4FD1C5]' : 'text-[#8A94A6]'
                }`}
                fill={isActive ? 'currentColor' : 'none'}
                fillOpacity={isActive ? 0.25 : 0}
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span
                className={`text-[10px] font-medium mt-1 relative z-10 truncate max-w-full ${
                  isActive ? 'text-[#4FD1C5] font-semibold' : 'text-[#8A94A6]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
