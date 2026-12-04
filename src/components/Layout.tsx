import { ReactNode, useEffect, useState } from 'react';
import { applyTheme, getInitialTheme, ThemeMode } from '../lib/theme';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { Footer } from './Footer';
import { InstallPrompt } from './InstallPrompt';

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Header theme={theme} onToggleTheme={handleToggleTheme} />
      <main id="main-content" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-4 pt-4">
        <InstallPrompt />
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
