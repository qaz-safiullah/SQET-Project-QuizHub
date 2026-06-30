import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import TakeQuiz from './pages/TakeQuiz';
import CreateQuiz from './pages/CreateQuiz';
import Submissions from './pages/Submissions';
import MyResults from './pages/MyResults';
import Sidebar from './components/Sidebar';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 overflow-x-hidden">
        <Routes>
          <Route path="/" element={user.role === 'teacher' ? <TeacherDashboard /> : <StudentDashboard />} />
          <Route path="/create" element={user.role === 'teacher' ? <CreateQuiz /> : <Navigate to="/" />} />
          <Route path="/edit/:id" element={user.role === 'teacher' ? <CreateQuiz /> : <Navigate to="/" />} />
          <Route path="/submissions" element={user.role === 'teacher' ? <Submissions /> : <Navigate to="/" />} />
          <Route path="/quiz/:id" element={user.role === 'student' ? <TakeQuiz /> : <Navigate to="/" />} />
          <Route path="/my-results" element={user.role === 'student' ? <MyResults /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}
