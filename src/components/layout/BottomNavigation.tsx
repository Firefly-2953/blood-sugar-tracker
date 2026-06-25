import {
  Activity,
  BarChart3,
  Settings,
  LayoutDashboard,
  type LucideIcon,
} from 'lucide-react';

export type AppTab = 'dashboard' | 'history' | 'insights' | 'settings';

type BottomNavigationProps = {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
};

const tabs: { id: AppTab; label: string; Icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'history', label: 'History', Icon: Activity },
  { id: 'insights', label: 'Insights', Icon: BarChart3 },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export function BottomNavigation({
  activeTab,
  onTabChange,
}: BottomNavigationProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {tabs.map((tab) => {
        const { Icon } = tab;

        return (
          <button
            className={`bottom-nav__item ${
              activeTab === tab.id ? 'bottom-nav__item--active' : ''
            }`}
            type="button"
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            <Icon aria-hidden="true" size={20} strokeWidth={2.4} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
