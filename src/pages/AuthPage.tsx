import { FormEvent, useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Stethoscope } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../lib/auth';

type AuthMode = 'login' | 'signup';

export function AuthPage({ mode }: { mode: AuthMode }) {
  const isSignup = mode === 'signup';
  const navigate = useNavigate();
  const { configured, user, signIn, signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeType, setNoticeType] = useState<'success' | 'error'>('error');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice('');
    if (!configured) {
      setNotice('MongoDB authentication is not configured on this deployment. Set the server-only MONGODB_URI environment variable, then redeploy. Your credentials were not sent or saved.');
      setNoticeType('error');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '').trim();
    const password = String(formData.get('password') ?? '');
    setBusy(true);
    try {
      if (isSignup) {
        const fullName = String(formData.get('name') ?? '').trim();
        await signUp(email, password, fullName);
        navigate('/', { replace: true });
      } else {
        await signIn(email, password);
        navigate('/', { replace: true });
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'We could not complete that request. Please try again.');
      setNoticeType('error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-md py-5 sm:py-10">
      <SeoHead
        title={`${isSignup ? 'Create an account' : 'Sign in'} — MedSnap Study`}
        description={`${isSignup ? 'Create' : 'Access'} your MedSnap Study account.`}
        path={isSignup ? '/signup' : '/login'}
      />
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-br from-teal-700 to-teal-800 px-6 py-7 text-white dark:from-teal-600 dark:to-teal-800">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <Stethoscope className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-teal-100">
            MedSnap Study
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            {isSignup ? 'Make study time count.' : 'Welcome back.'}
          </h1>
          <p className="mt-1 text-sm text-teal-50/90">
            {isSignup
              ? 'Create an account to keep your learning journey close.'
              : 'Pick up where your nursing prep left off.'}
          </p>
        </div>

        <div className="p-6">
          <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <Link
              to="/login"
              aria-current={!isSignup ? 'page' : undefined}
              className={`flex min-h-[42px] flex-1 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                !isSignup
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Log in
            </Link>
            <Link
              to="/signup"
              aria-current={isSignup ? 'page' : undefined}
              className={`flex min-h-[42px] flex-1 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                isSignup
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Sign up
            </Link>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Your name
                </span>
                <input
                  autoComplete="name"
                  disabled={!configured || busy}
                  name="name"
                  type="text"
                  placeholder="e.g. Alex Johnson"
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Email address
              </span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  autoComplete="email"
                  disabled={!configured || busy}
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Password
              </span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  disabled={!configured || busy}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                  minLength={isSignup ? 8 : undefined}
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  disabled={!configured || busy}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {isSignup && (
              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-700" />
                <span>I agree to use MedSnap Study for educational purposes only.</span>
              </label>
            )}

            <button
              type="submit"
              disabled={!configured || busy}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-bold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {!configured && (
            <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              To enable account authentication, configure the server-only <code>MONGODB_URI</code> setting in your deployment environment, then redeploy. The form is disabled until the API confirms MongoDB is configured; credentials are not sent or saved.
            </p>
          )}
          {notice && (
            <p
              role="status"
              className={`mt-4 rounded-xl border p-3 text-xs leading-relaxed ${
                noticeType === 'success'
                  ? 'border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-200'
                  : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
              }`}
            >
              {notice}
            </p>
          )}

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
            {isSignup ? 'Already have an account?' : 'New to MedSnap Study?'}{' '}
            <Link
              to={isSignup ? '/login' : '/signup'}
              className="font-bold text-teal-700 hover:underline dark:text-teal-400"
            >
              {isSignup ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
