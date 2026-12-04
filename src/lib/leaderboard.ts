export interface LeaderboardEntry {
  id?: string;
  nickname: string;
  week_key: string;
  points: number;
  streak: number;
  updated_at?: string;
}

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';
const FEATURE_FLAG =
  (import.meta.env.VITE_ENABLE_LEADERBOARD as string | undefined)?.trim().toLowerCase() === 'true';

export function isLeaderboardEnabled(): boolean {
  return FEATURE_FLAG && Boolean(SUPABASE_URL) && Boolean(SUPABASE_ANON_KEY);
}

export function getCurrentWeekKey(date: Date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export async function fetchWeeklyLeaderboard(
  weekKey: string = getCurrentWeekKey()
): Promise<LeaderboardEntry[]> {
  if (!isLeaderboardEnabled()) return [];

  const endpoint = `${SUPABASE_URL}/rest/v1/weekly_leaderboard?week_key=eq.${encodeURIComponent(
    weekKey
  )}&order=points.desc,streak.desc&limit=10`;

  const res = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });

  if (!res.ok) {
    throw new Error('Could not fetch leaderboard');
  }
  return (await res.json()) as LeaderboardEntry[];
}

export async function submitWeeklyScore(
  nickname: string,
  points: number,
  streak: number,
  weekKey: string = getCurrentWeekKey()
): Promise<void> {
  if (!isLeaderboardEnabled()) return;

  const cleanName = nickname.trim().slice(0, 24);
  if (!cleanName) throw new Error('Enter a nickname');

  const endpoint = `${SUPABASE_URL}/rest/v1/weekly_leaderboard?on_conflict=nickname,week_key`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Prefer: 'resolution=merge-duplicates',
    },
    body: JSON.stringify({
      nickname: cleanName,
      week_key: weekKey,
      points,
      streak,
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    throw new Error('Could not submit score');
  }
}
