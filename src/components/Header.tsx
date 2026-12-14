import { Moon, Sun, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeMode } from '../lib/theme';
import { useAuth } from '../lib/auth';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const { user, loading, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-2.5 rounded-lg pr-2 focus-visible:ring-2"
          aria-label="MedSnap Study Home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm dark:bg-teal-500 dark:text-slate-950">
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              MedSnap Study
            </span>
            <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400">
              by @medsnapdaily
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          {!loading && (user ? (
            <>
              <span
                title={user.email ?? 'Signed in'}
                className="hidden max-w-32 truncate text-xs font-medium text-slate-600 dark:text-slate-300 sm:block"
              >
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => void signOut().catch(() => undefined)}
                className="flex min-h-[40px] items-center rounded-lg px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3 sm:text-sm"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex min-h-[40px] items-center rounded-lg px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:px-3 sm:text-sm"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="flex min-h-[40px] items-center rounded-lg bg-teal-700 px-2.5 text-xs font-bold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 sm:px-3 sm:text-sm"
              >
                Sign up
              </Link>
            </>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="ml-0.5 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:ml-1 sm:h-11 sm:w-11"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
