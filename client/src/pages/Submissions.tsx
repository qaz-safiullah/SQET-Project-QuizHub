import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { quizApi } from '../utils/api';
import type { Submission, SubmissionDetail } from '../types';

const getGradeColor = (pct: number) => {
  if (pct >= 80) return 'text-emerald-400';
  if (pct >= 60) return 'text-yellow-400';
  return 'text-red-400';
};

const getGradeBg = (pct: number) => {
  if (pct >= 80) return 'bg-emerald-500';
  if (pct >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
};

export default function Submissions() {
  const [searchParams] = useSearchParams();
  const quizFilter = searchParams.get('quizId');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState<SubmissionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadSubmissions = () => {
    setLoading(true);
    const fetcher = quizFilter
      ? quizApi.getSubmissionsByQuiz(quizFilter)
      : quizApi.getSubmissions();
    fetcher.then(setSubmissions).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { loadSubmissions(); }, [quizFilter]);

  const viewDetails = async (submissionId: string) => {
    setDetailLoading(true);
    try {
      const data = await quizApi.getSubmissionDetails(submissionId);
      setSelectedSub(data);
    } catch {
      setSelectedSub(null);
    } finally {
      setDetailLoading(false);
    }
  };

  if (selectedSub) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          onClick={() => setSelectedSub(null)}
          className="text-primary-400 hover:text-primary-300 font-medium flex items-center gap-2"
        >
          ← Back to Submissions
        </button>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-white mb-2">{selectedSub.quiz.title}</h2>
          <p className="text-gray-400 mb-4">{selectedSub.quiz.description}</p>
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-400">Student</p>
              <p className="text-white font-medium">{selectedSub.submission.studentName}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Score</p>
              <p className={`text-2xl font-bold ${getGradeColor(selectedSub.submission.percentage)}`}>
                {selectedSub.submission.percentage}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Correct</p>
              <p className="text-white font-medium">{selectedSub.submission.score}/{selectedSub.submission.total}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Completed</p>
              <p className="text-gray-300 text-sm">{new Date(selectedSub.submission.completedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {detailLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500" />
          </div>
        ) : (
          selectedSub.answerDetails.map((detail, idx) => (
            <div key={idx} className={`glass rounded-2xl p-6 border-l-4 ${
              detail.isCorrect ? 'border-emerald-500' : 'border-red-500'
            }`}>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold ${
                  detail.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {idx + 1}
                </span>
                {detail.questionText}
                <span className="text-lg">{detail.isCorrect ? '✅' : '❌'}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {detail.options.map((opt, oIdx) => {
                  let className = 'p-4 rounded-xl border-2 text-left ';
                  if (oIdx === detail.correctAnswerIndex) {
                    className += 'border-emerald-500 bg-emerald-500/10 text-emerald-300';
                  } else if (oIdx === detail.selectedIndex && !detail.isCorrect) {
                    className += 'border-red-500 bg-red-500/10 text-red-300';
                  } else {
                    className += 'border-gray-700/50 bg-gray-900/30 text-gray-300';
                  }
                  return (
                    <div key={oIdx} className={className}>
                      <span className="text-xs block mb-1 opacity-60">Option {oIdx + 1}</span>
                      {opt}
                      {oIdx === detail.correctAnswerIndex && (
                        <span className="text-xs text-emerald-400 block mt-1 font-medium">✓ Correct answer</span>
                      )}
                      {oIdx === detail.selectedIndex && !detail.isCorrect && (
                        <span className="text-xs text-red-400 block mt-1 font-medium">✗ Your answer</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Submissions</h1>
        <p className="text-gray-400 mt-1">Review all student quiz results</p>
      </div>

      <div className="glass rounded-2xl p-6 overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-3">📊</p>
            <p>No submissions yet</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary-500/10">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Student</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Quiz</th>
                <th className="text-center py-3 px-4 text-gray-400 font-medium">Score</th>
                <th className="text-center py-3 px-4 text-gray-400 font-medium">Percentage</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Completed</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s._id} className="border-b border-gray-800/50 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 text-white whitespace-nowrap">{s.studentName}</td>
                  <td className="py-3 px-4 text-gray-300">{typeof s.quizId === 'object' ? s.quizId.title : 'Quiz'}</td>
                  <td className="py-3 px-4 text-center text-white">{s.score}/{s.total}</td>
                  <td className={`py-3 px-4 text-center font-semibold ${getGradeColor(s.percentage)}`}>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-gray-800 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getGradeBg(s.percentage)}`}
                          style={{ width: `${s.percentage}%` }}
                        />
                      </div>
                      {s.percentage}%
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-500 whitespace-nowrap">
                    {new Date(s.completedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => viewDetails(s._id)}
                      className="px-3 py-1.5 text-xs font-medium text-primary-400 border border-primary-500/20 rounded-lg hover:bg-primary-500/10 transition-all"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
