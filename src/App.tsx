import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { QuizzesPage } from './pages/QuizzesPage';
import { QuizPlayPage } from './pages/QuizPlayPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { DailyPage } from './pages/DailyPage';
import { ProgressPage } from './pages/ProgressPage';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/quizzes/:topicId" element={<QuizPlayPage />} />
          <Route path="/flashcards" element={<FlashcardsPage />} />
          <Route path="/daily" element={<DailyPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
