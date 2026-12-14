import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './lib/auth';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const QuizzesPage = lazy(() =>
  import('./pages/QuizzesPage').then((m) => ({ default: m.QuizzesPage }))
);
const QuizPlayPage = lazy(() =>
  import('./pages/QuizPlayPage').then((m) => ({ default: m.QuizPlayPage }))
);
const FlashcardsPage = lazy(() =>
  import('./pages/FlashcardsPage').then((m) => ({ default: m.FlashcardsPage }))
);
const DailyPage = lazy(() =>
  import('./pages/DailyPage').then((m) => ({ default: m.DailyPage }))
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const LoginPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: () => <m.AuthPage mode="login" /> }))
);
const SignupPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: () => <m.AuthPage mode="signup" /> }))
);

function RouteFallback() {
  return (
    <div className="py-10 text-center text-sm font-medium text-slate-600 dark:text-slate-300">
      Loading...
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/quizzes/:topicId" element={<QuizPlayPage />} />
              <Route path="/flashcards" element={<FlashcardsPage />} />
              <Route path="/daily" element={<DailyPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
