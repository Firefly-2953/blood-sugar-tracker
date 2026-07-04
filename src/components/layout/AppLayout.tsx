import type { ReactNode } from 'react';
import { Header } from './Header';

type AppLayoutProps = {
  children: ReactNode;
  navigation?: ReactNode;
};

export function AppLayout({ children, navigation }: AppLayoutProps) {
  return (
    <div className="page-shell">
      <div className="mobile-app-shell premium-background-atmosphere">
        <Header />
        <main className="app-main">{children}</main>
        {navigation}
      </div>
    </div>
  );
}
