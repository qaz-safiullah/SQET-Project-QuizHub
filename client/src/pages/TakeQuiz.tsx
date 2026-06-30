import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizApi } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import type { Quiz, AnswerDetail } from '../types';

export default function TakeQuiz() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [alreadyAttempted, setAlreadyAttempted] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ percentage: number; score: number; total: number; answerDetails?: AnswerDetail[] } | null>(null);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [showUnansweredModal, setShowUnansweredModal] = useState(false);
  const [unansweredList, setUnansweredList] = useState<number[]>([]);
  const questionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isExpired = timeLeft <= 0;

  const doSubmit = useCallback(async (finalAnswers: number[]) => {
    if (!quiz || !user) return;
    setSubmitting(true);
    try {
      const res = await quizApi.submit({ quizId: quiz._id, answers: finalAnswers });
      setResult(res);
      toast.success('Quiz submitted!');
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Failed to submit quiz';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }, [quiz, user]);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      quizApi.getById(id).catch(() => null),
      quizApi.getMySubmissions().catch(() => []),
    ]).then(([quizData, submissions]) => {
      if (!quizData) {
        toast.error('Quiz not found');
        navigate('/');
        return;
      }
      setQuiz(quizData);
      setAnswers(new Array(quizData.questions.length).fill(-1));
      const totalSec = quizData.questions.length * (quizData.timePerQuestion || 30);
      setTimeLeft(totalSec);
      const attempted = submissions.find((s: any) => (s.quizId._id || s.quizId) === id);
      if (attempted) {
        setAlreadyAttempted(true);
      }
    }).catch(() => {
      navigate('/');
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (alreadyAttempted || result || !quiz || timeLeft === 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [alreadyAttempted, result, quiz, timeLeft]);

  useEffect(() => {
    if (isExpired && quiz && !result && !submitting && !alreadyAttempted) {
      const filled = answers.map((a) => (a === -1 ? -1 : a));
      doSubmit(filled);
    }
  }, [isExpired, quiz, result, submitting, answers, doSubmit, alreadyAttempted]);

  const handleAnswer = (qIndex: number, optIndex: number) => {
    const updated = [...answers];
    updated[qIndex] = optIndex;
    setAnswers(updated);
  };

  const handleSubmitClick = () => {
    setError('');
    const unanswered = answers.reduce<number[]>((acc, a, i) => {
      if (a === -1) acc.push(i);
      return acc;
    }, []);
    if (unanswered.length > 0) {
      setUnansweredList(unanswered);
      setShowUnansweredModal(true);
      return;
    }
    doSubmit(answers);
  };

  const goToQuestion = (qIdx: number) => {
    setShowUnansweredModal(false);
    const el = questionRefs.current[qIdx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.outline = '2px solid #f87171';
      el.style.outlineOffset = '4px';
      setTimeout(() => {
        if (el) { el.style.outline = ''; el.style.outlineOffset = ''; }
      }, 3000);
    }
  };

  const submitAnyway = () => {
    setShowUnansweredModal(false);
    doSubmit(answers);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (alreadyAttempted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="w-24 h-24 rounded-full mx-auto mb-6 bg-yellow-500/20 text-yellow-400 flex items-center justify-center text-4xl">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Already Attempted</h2>
          <p className="text-gray-400 mb-6">You have already taken this quiz. Each quiz can only be attempted once.</p>
          <button onClick={() => navigate('/')} className="px-8 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all">
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (result && quiz) {
    const isPassing = result.percentage >= 60;
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass rounded-2xl p-8 text-center">
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl ${
            isPassing ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {isPassing ? '🎉' : '😅'}
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
          <p className="text-gray-400 mb-6">{quiz.title}</p>
          <div className="flex justify-center gap-8 mb-6">
            <div className="text-center">
              <p className={`text-4xl font-bold ${isPassing ? 'text-emerald-400' : 'text-red-400'}`}>{result.percentage}%</p>
              <p className="text-gray-500 text-sm">Score</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-white">{result.score}/{result.total}</p>
              <p className="text-gray-500 text-sm">Correct</p>
            </div>
          </div>
          <div className="w-full bg-gray-800/50 rounded-full h-3 mb-6 max-w-md mx-auto">
            <div className={`h-3 rounded-full transition-all duration-1000 ${
              isPassing ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-red-500 to-red-400'
            }`} style={{ width: `${result.percentage}%` }} />
          </div>
        </div>

        {(result.answerDetails || []).map((detail, idx) => (
          <div key={idx} className={`glass rounded-2xl p-6 border-l-4 ${detail.isCorrect ? 'border-emerald-500' : 'border-red-500'}`}>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold ${
                detail.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}>{idx + 1}</span>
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
                    {oIdx === detail.correctAnswerIndex && <span className="text-xs text-emerald-400 block mt-1 font-medium">✓ Correct answer</span>}
                    {oIdx === detail.selectedIndex && !detail.isCorrect && <span className="text-xs text-red-400 block mt-1 font-medium">✗ Your answer</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex gap-4">
          <button onClick={() => navigate('/')} className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all shadow-lg shadow-primary-500/20">
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (!quiz) return null;

  const timerWarning = timeLeft <= 60;
  const timerCritical = timeLeft <= 30;
  const totalSec = quiz.questions.length * (quiz.timePerQuestion || 30);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{quiz.title}</h1>
            <p className="text-gray-400 mt-1">{quiz.description}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-primary-400 text-sm">{quiz.questions.length} questions</span>
              <span className="text-gray-600">·</span>
              <span className="text-gray-400 text-sm">{quiz.timePerQuestion || 30}s per question</span>
            </div>
          </div>
          <div className={`text-center px-5 py-3 rounded-xl border-2 transition-all ${
            timerCritical
              ? 'border-red-500/70 bg-red-500/15 text-red-400 animate-pulse'
              : timerWarning
              ? 'border-orange-500/50 bg-orange-500/10 text-orange-400'
              : 'border-primary-500/30 bg-primary-500/10 text-primary-400'
          }`}>
            <div className="text-2xl font-bold font-mono">{formatTime(timeLeft)}</div>
            <div className="text-xs mt-0.5 opacity-70">remaining</div>
          </div>
        </div>
        <div className="mt-3 w-full bg-gray-800/50 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all duration-1000 ${
              timerCritical ? 'bg-red-500' : timerWarning ? 'bg-orange-500' : 'bg-primary-500'
            }`}
            style={{ width: `${(timeLeft / totalSec) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium">
          {error}
        </div>
      )}

      {quiz.questions.map((q, qIdx) => (
        <div
          key={qIdx}
          ref={(el) => { questionRefs.current[qIdx] = el; }}
          className={`glass rounded-2xl p-6 space-y-4 border-l-4 transition-all ${
            answers[qIdx] === -1 ? 'border-gray-700' : 'border-primary-500'
          }`}
        >
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary-500/20 text-primary-400 flex items-center justify-center text-sm font-bold">
              {qIdx + 1}
            </span>
            {q.questionText}
            {answers[qIdx] === -1 && <span className="text-xs text-red-400 ml-auto">Not answered</span>}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {q.options.map((opt, oIdx) => (
              <button
                key={oIdx}
                onClick={() => handleAnswer(qIdx, oIdx)}
                className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                  answers[qIdx] === oIdx
                    ? 'border-primary-500 bg-primary-500/10 text-primary-300 shadow-lg shadow-primary-500/10'
                    : 'border-gray-700/50 bg-gray-900/30 text-gray-300 hover:border-gray-600 hover:bg-gray-900/50'
                }`}
              >
                <span className="text-xs text-gray-500 block mb-1">Option {oIdx + 1}</span>
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="flex gap-4">
        <button onClick={() => navigate('/')} className="px-6 py-3 border border-gray-600 text-gray-400 rounded-xl hover:bg-gray-800/50 transition-all">
          Cancel
        </button>
        <button
          onClick={handleSubmitClick}
          disabled={submitting}
          className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 disabled:opacity-50 transition-all shadow-lg shadow-primary-500/20"
        >
          {submitting ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </div>

      {showUnansweredModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUnansweredModal(false)} />
          <div className="relative glass rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-xl font-bold text-white">Unanswered Questions</h3>
            <p className="text-gray-400 text-sm">
              You have {unansweredList.length} unanswered question{unansweredList.length > 1 ? 's' : ''}. Would you like to review them or submit anyway?
            </p>
            <div className="flex flex-wrap gap-2">
              {unansweredList.map((qIdx) => (
                <button
                  key={qIdx}
                  onClick={() => goToQuestion(qIdx)}
                  className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all"
                >
                  Q{qIdx + 1}
                </button>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowUnansweredModal(false)}
                className="flex-1 py-2.5 border border-gray-600 text-gray-400 rounded-xl hover:bg-gray-800/50 transition-all text-sm"
              >
                Continue Quiz
              </button>
              <button
                onClick={submitAnyway}
                className="flex-1 py-2.5 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 transition-all text-sm shadow-lg shadow-primary-500/20"
              >
                Submit Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}