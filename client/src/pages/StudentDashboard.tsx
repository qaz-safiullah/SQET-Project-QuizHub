import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizApi } from '../utils/api';
import type { Quiz, Submission } from '../types';

export default function StudentDashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      quizApi.getPublished().catch(() => []),
      quizApi.getMySubmissions().catch(() => []),
    ]).then(([q, s]) => {
      setQuizzes(q);
      setMySubmissions(s);
    }).finally(() => setLoading(false));
  }, []);

  const attemptedQuizIds = new Set(mySubmissions.map(s => s.quizId._id || s.quizId));

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Available Quizzes</h1>
        <p className="text-gray-400 mt-1">Select a quiz to test your knowledge</p>
      </div>

      {mySubmissions.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Your Recent Results</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mySubmissions.slice(0, 3).map((s) => (
              <Link
                key={s._id}
                to={`/my-results?id=${s._id}`}
                className="glass-hover rounded-xl p-4 transition-all border border-primary-500/10 hover:border-primary-500/30"
              >
                <p className="text-white font-medium truncate">{s.quizTitle || 'Quiz'}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`text-2xl font-bold ${s.percentage >= 60 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {s.percentage}%
                  </span>
                  <span className="text-gray-400 text-sm">{s.score}/{s.total}</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${s.percentage >= 80 ? 'bg-emerald-500' : s.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${s.percentage}%` }}
                  />
                </div>
              </Link>
            ))}
            {mySubmissions.length > 3 && (
              <Link to="/my-results" className="glass-hover rounded-xl p-4 flex items-center justify-center border border-primary-500/10 hover:border-primary-500/30 text-primary-400 font-medium">
                View All Results →
              </Link>
            )}
          </div>
        </div>
      )}

      {quizzes.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-5xl mb-4">📚</p>
          <p className="text-gray-400 text-lg">No quizzes available yet. Check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz, idx) => {
            const attempted = attemptedQuizIds.has(quiz._id);
            const sub = mySubmissions.find(s => (s.quizId._id || s.quizId) === quiz._id);
            return (
              <div key={quiz._id} className={`glass rounded-2xl p-6 transition-all duration-300 ${
                attempted ? 'opacity-75' : 'glass-hover'
              }`} style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 flex items-center justify-center text-xl">
                    📝
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold truncate">{quiz.title}</h3>
                  </div>
                </div>
                <p className="text-gray-400 text-sm line-clamp-2 mb-4">{quiz.description}</p>
                <div className="flex items-center justify-between text-sm mb-4">
                  <span className="text-primary-400">{quiz.questions.length} questions</span>
                  <span className="text-gray-400">
                    {quiz.timePerQuestion || 30}s/q · {Math.floor(quiz.questions.length * (quiz.timePerQuestion || 30) / 60)}:{String(quiz.questions.length * (quiz.timePerQuestion || 30) % 60).padStart(2, '0')} min
                  </span>
                </div>
                {attempted ? (
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-emerald-400 font-medium">✓ Completed</span>
                      <span className={`font-bold ${sub && sub.percentage >= 60 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {sub ? `${sub.percentage}%` : ''}
                      </span>
                    </div>
                    {sub && (
                      <Link
                        to={`/my-results?id=${sub._id}`}
                        className="block w-full py-2 text-center text-xs font-medium border border-primary-500/20 text-primary-400 rounded-xl hover:bg-primary-500/10 transition-all"
                      >
                        Review Answers
                      </Link>
                    )}
                  </div>
                ) : (
                  <Link
                    to={`/quiz/${quiz._id}`}
                    className="block w-full py-2.5 text-center text-sm font-medium bg-gradient-to-r from-primary-600 to-purple-600 text-white rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all shadow-lg shadow-primary-500/20"
                  >
                    Start Quiz →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
