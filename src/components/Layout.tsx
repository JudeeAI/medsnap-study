import { ReactNode, useEffect, useState } from 'react';
import { applyTheme, getInitialTheme, ThemeMode } from '../lib/theme';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header theme={theme} onToggleTheme={handleToggleTheme} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-4 pt-4">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
