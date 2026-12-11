import { Home, ClipboardCheck, Layers, Flame, BarChart3 } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck, end: false },
  { to: '/flashcards', label: 'Flashcards', icon: Layers, end: false },
  { to: '/daily', label: 'Daily', icon: Flame, end: false },
  { to: '/progress', label: 'Progress', icon: BarChart3, end: false },
];

export function BottomNav() {
  const { pathname } = useLocation();
  if (pathname === '/login' || pathname === '/signup') return null;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur pb-safe dark:border-slate-800 dark:bg-slate-900/95"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-teal-100 dark:bg-teal-900/60' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
