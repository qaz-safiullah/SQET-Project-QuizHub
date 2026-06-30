import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { quizApi } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import type { Quiz } from '../types';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuizzes = () => {
    setLoading(true);
    quizApi.getTeacherQuizzes().then(setQuizzes).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { loadQuizzes(); }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await quizApi.delete(id);
      toast.success('Quiz deleted');
      loadQuizzes();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      await quizApi.toggleStatus(id);
      toast.success('Status updated');
      loadQuizzes();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Teacher Dashboard</h1>
          <p className="text-gray-400 mt-1">Manage your quizzes and review submissions</p>
        </div>
        <Link
          to="/create"
          className="px-6 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all duration-200 shadow-lg shadow-primary-500/20 shrink-0"
        >
          + Create Quiz
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass rounded-xl p-6 border-l-4 border-primary-500">
          <p className="text-3xl font-bold text-white">{quizzes.length}</p>
          <p className="text-gray-400 text-sm mt-1">Total Quizzes</p>
        </div>
        <div className="glass rounded-xl p-6 border-l-4 border-purple-500">
          <p className="text-3xl font-bold text-white">{quizzes.filter(q => q.status === 'published').length}</p>
          <p className="text-gray-400 text-sm mt-1">Published</p>
        </div>
        <Link to="/submissions" className="glass rounded-xl p-6 border-l-4 border-emerald-500 hover:bg-white/5 transition-all cursor-pointer">
          <p className="text-3xl font-bold text-white">{quizzes.filter(q => q.status === 'draft').length}</p>
          <p className="text-gray-400 text-sm mt-1">Drafts</p>
        </Link>
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Your Quizzes</h2>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500" />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-4xl mb-3">📝</p>
            <p>No quizzes created yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {quizzes.map((quiz) => (
              <div key={quiz._id} className="glass-hover rounded-xl p-4 transition-all duration-200 border border-transparent hover:border-primary-500/20">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-medium truncate">{quiz.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        quiz.status === 'published'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {quiz.status}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-1">{quiz.description}</p>
                    <p className="text-primary-400 text-xs mt-1">{quiz.questions.length} questions</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <button
                      onClick={() => handleToggleStatus(quiz._id)}
                      className="px-3 py-1.5 text-xs font-medium border border-primary-500/20 text-primary-400 rounded-lg hover:bg-primary-500/10 transition-all"
                    >
                      {quiz.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </button>
                    <Link
                      to={`/edit/${quiz._id}`}
                      className="px-3 py-1.5 text-xs font-medium border border-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/10 transition-all"
                    >
                      Edit
                    </Link>
                    <Link
                      to={`/submissions?quizId=${quiz._id}`}
                      className="px-3 py-1.5 text-xs font-medium border border-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/10 transition-all"
                    >
                      Results
                    </Link>
                    <button
                      onClick={() => handleDelete(quiz._id, quiz.title)}
                      className="px-3 py-1.5 text-xs font-medium border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/10 transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
