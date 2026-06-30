import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { quizApi } from '../utils/api';
import type { Submission, SubmissionDetail } from '../types';

export default function MyResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSub, setSelectedSub] = useState<SubmissionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const submissionIdParam = searchParams.get('id');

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

  useEffect(() => {
    quizApi.getMySubmissions().then((data) => {
      setSubmissions(data);
      if (submissionIdParam) {
        viewDetails(submissionIdParam);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const closeDetails = () => {
    setSelectedSub(null);
    setSearchParams({});
  };

  if (selectedSub) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          onClick={closeDetails}
          className="text-primary-400 hover:text-primary-300 font-medium flex items-center gap-2"
        >
          ← Back to Results
        </button>

        <div className="glass rounded-2xl p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">{selectedSub.quiz.title}</h2>
          <p className="text-gray-400 mb-4">{selectedSub.quiz.description}</p>
          <div className="flex justify-center gap-8">
            <div className="text-center">
              <p className={`text-4xl font-bold ${selectedSub.submission.percentage >= 60 ? 'text-emerald-400' : 'text-red-400'}`}>
                {selectedSub.submission.percentage}%
              </p>
              <p className="text-gray-500 text-sm">Score</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-white">{selectedSub.submission.score}/{selectedSub.submission.total}</p>
              <p className="text-gray-500 text-sm">Correct</p>
            </div>
          </div>
          <div className="w-full bg-gray-800/50 rounded-full h-3 mt-4 max-w-md mx-auto">
            <div
              className={`h-3 rounded-full ${selectedSub.submission.percentage >= 80 ? 'bg-emerald-500' : selectedSub.submission.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${selectedSub.submission.percentage}%` }}
            />
          </div>
          <p className="text-gray-500 text-sm mt-4">
            Completed: {new Date(selectedSub.submission.completedAt).toLocaleString()}
          </p>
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
                  let className = 'p-4 rounded-xl border-2 text-left transition-all ';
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
        <h1 className="text-3xl font-bold text-white">My Results</h1>
        <p className="text-gray-400 mt-1">Review all your quiz attempts</p>
      </div>

      <div className="glass rounded-2xl p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-3">📊</p>
            <p>No quiz attempts yet. Start a quiz to see your results!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((s) => (
              <div
                key={s._id}
                onClick={() => viewDetails(s._id)}
                className="glass-hover rounded-xl p-4 cursor-pointer transition-all border border-transparent hover:border-primary-500/20"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-medium truncate">{s.quizTitle || 'Quiz'}</h3>
                    <p className="text-gray-400 text-xs mt-1">
                      Completed: {new Date(s.completedAt).toLocaleDateString()} — {s.totalQuestions || s.total} questions
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className={`text-lg font-bold ${s.percentage >= 60 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {s.percentage}%
                      </p>
                      <p className="text-gray-500 text-xs">{s.score}/{s.total}</p>
                    </div>
                    <div className="w-24 bg-gray-800 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${s.percentage >= 80 ? 'bg-emerald-500' : s.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${s.percentage}%` }}
                      />
                    </div>
                    <span className="text-primary-400 text-sm">View →</span>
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
