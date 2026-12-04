import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import {
  fetchWeeklyLeaderboard,
  getCurrentWeekKey,
  isLeaderboardEnabled,
  LeaderboardEntry,
  submitWeeklyScore,
} from '../lib/leaderboard';

interface WeeklyLeaderboardProps {
  points: number;
  streak: number;
}

const NICKNAME_KEY = 'medsnap_leaderboard_nickname';

export function WeeklyLeaderboard({ points, streak }: WeeklyLeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [nickname, setNickname] = useState<string>(() => {
    try {
      return localStorage.getItem(NICKNAME_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'submitting' | 'error'>('loading');
  const [message, setMessage] = useState<string | null>(null);

  const weekKey = getCurrentWeekKey();

  useEffect(() => {
    if (!isLeaderboardEnabled()) return;
    let cancelled = false;
    fetchWeeklyLeaderboard(weekKey)
      .then((rows) => {
        if (cancelled) return;
        setEntries(rows);
        setStatus('idle');
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [weekKey]);

  if (!isLeaderboardEnabled()) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) return;
    setStatus('submitting');
    setMessage(null);
    try {
      localStorage.setItem(NICKNAME_KEY, trimmed);
      await submitWeeklyScore(trimmed, points, streak, weekKey);
      const refreshed = await fetchWeeklyLeaderboard(weekKey);
      setEntries(refreshed);
      setStatus('idle');
      setMessage('Score posted to this week’s board!');
    } catch {
      setStatus('error');
      setMessage('Unable to post right now (check connection).');
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Weekly Leaderboard
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {weekKey}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <label htmlFor="leaderboard-nickname" className="sr-only">
          Study nickname
        </label>
        <input
          id="leaderboard-nickname"
          type="text"
          maxLength={24}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Your study nickname"
          className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        <button
          type="submit"
          disabled={status === 'submitting' || !nickname.trim()}
          className="min-h-[44px] rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950"
        >
          {status === 'submitting' ? 'Saving...' : `Post (${points} pts)`}
        </button>
      </form>

      {message && (
        <p className="text-xs font-medium text-teal-700 dark:text-teal-400" role="status">
          {message}
        </p>
      )}

      {status === 'loading' ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">Loading leaderboard...</p>
      ) : status === 'error' && entries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Leaderboard offline — your local progress is still saved.
        </p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No scores posted yet this week. Be the first!
        </p>
      ) : (
        <ol className="space-y-1.5">
          {entries.map((entry, idx) => (
            <li
              key={`${entry.nickname}-${idx}`}
              className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70"
            >
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                #{idx + 1} {entry.nickname}
              </span>
              <span className="font-bold text-teal-700 dark:text-teal-400">
                {entry.points} pts • {entry.streak}d
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
