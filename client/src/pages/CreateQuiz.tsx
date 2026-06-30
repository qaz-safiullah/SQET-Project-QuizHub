import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizApi } from '../utils/api';
import toast from 'react-hot-toast';

interface QuestionForm {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
}

export default function CreateQuiz() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [questions, setQuestions] = useState<QuestionForm[]>([
    { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (id) {
      quizApi.getById(id).then((quiz) => {
        setTitle(quiz.title);
        setDescription(quiz.description);
        setStatus(quiz.status);
        setTimePerQuestion(quiz.timePerQuestion ?? 30);
        setQuestions(quiz.questions.map((q: any) => ({
          questionText: q.questionText,
          options: [...q.options],
          correctAnswerIndex: q.correctAnswerIndex,
        })));
      }).catch(() => {
        toast.error('Quiz not found');
        navigate('/');
      }).finally(() => setLoading(false));
    }
  }, [id, navigate]);

  const addQuestion = () => {
    setQuestions([...questions, { questionText: '', options: ['', '', '', ''], correctAnswerIndex: 0 }]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: keyof QuestionForm, value: string | number) => {
    const updated = [...questions];
    if (field === 'questionText') updated[index].questionText = value as string;
    else if (field === 'correctAnswerIndex') updated[index].correctAnswerIndex = value as number;
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const totalTime = questions.length * timePerQuestion;

  const handleSubmit = async (e: React.FormEvent, submitStatus?: 'draft' | 'published') => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are required');
      return;
    }
    for (const q of questions) {
      if (!q.questionText.trim() || q.options.some((o) => !o.trim())) {
        toast.error('All questions must have text and 4 options');
        return;
      }
    }
    const finalStatus = submitStatus || status;
    const payload = {
      title: title.trim(),
      description: description.trim(),
      status: finalStatus,
      timePerQuestion,
      questions: questions.map((q) => ({
        questionText: q.questionText,
        options: q.options,
        correctAnswerIndex: q.correctAnswerIndex,
      })),
    };
    setSubmitting(true);
    try {
      if (isEdit) {
        await quizApi.update(id!, payload);
        toast.success('Quiz updated!');
      } else {
        await quizApi.create(payload);
        toast.success('Quiz created!');
      }
      navigate('/');
    } catch {
      toast.error(isEdit ? 'Failed to update quiz' : 'Failed to create quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">{isEdit ? 'Edit Quiz' : 'Create a New Quiz'}</h1>
        <p className="text-gray-400 mt-1">{isEdit ? 'Update your quiz' : 'Design your multiple-choice quiz'}</p>
      </div>

      <form className="space-y-6">
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">Quiz Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., JavaScript Basics"
                className="w-full px-4 py-3 bg-gray-900/50 border border-primary-500/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 transition-all"
              />
            </div>
            <div className="pt-6">
              <button
                type="button"
                onClick={() => setStatus(status === 'draft' ? 'published' : 'draft')}
                className={`px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                  status === 'published'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                }`}
              >
                {status === 'published' ? 'Published' : 'Draft'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this quiz covers..."
              rows={2}
              className="w-full px-4 py-3 bg-gray-900/50 border border-primary-500/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 transition-all resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 p-4 rounded-xl bg-gray-900/30 border border-primary-500/10">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-300 mb-2">Time per Question</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={10}
                  max={300}
                  step={5}
                  value={timePerQuestion}
                  onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                  className="flex-1 accent-primary-500"
                />
                <div className="flex items-center gap-1 min-w-[80px]">
                  <input
                    type="number"
                    min={10}
                    max={600}
                    value={timePerQuestion}
                    onChange={(e) => {
                      const v = parseInt(e.target.value) || 30;
                      setTimePerQuestion(Math.max(10, Math.min(600, v)));
                    }}
                    className="w-16 px-2 py-1.5 bg-gray-900/50 border border-primary-500/20 rounded-lg text-white text-center text-sm focus:outline-none focus:border-primary-500/50"
                  />
                  <span className="text-gray-400 text-sm">sec</span>
                </div>
              </div>
            </div>
            <div className="text-center px-5 py-2 rounded-xl bg-primary-500/10 border border-primary-500/20">
              <p className="text-xs text-gray-400">Total Time</p>
              <p className="text-xl font-bold text-primary-400 font-mono">
                {Math.floor(totalTime / 60)}:{String(totalTime % 60).padStart(2, '0')}
              </p>
              <p className="text-xs text-gray-500">({questions.length} questions)</p>
            </div>
          </div>
        </div>

        {questions.map((q, qIdx) => (
          <div key={qIdx} className="glass rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Question {qIdx + 1}</h3>
              {questions.length > 1 && (
                <button type="button" onClick={() => removeQuestion(qIdx)} className="text-red-400 hover:text-red-300 text-sm">
                  Remove
                </button>
              )}
            </div>

            <input
              type="text"
              value={q.questionText}
              onChange={(e) => updateQuestion(qIdx, 'questionText', e.target.value)}
              placeholder="Enter your question..."
              className="w-full px-4 py-3 bg-gray-900/50 border border-primary-500/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-primary-500/50 transition-all"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {q.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateQuestion(qIdx, 'correctAnswerIndex', oIdx)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      q.correctAnswerIndex === oIdx
                        ? 'border-primary-500 bg-primary-500/20'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    {q.correctAnswerIndex === oIdx && <div className="w-3 h-3 rounded-full bg-primary-500" />}
                  </button>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                    placeholder={`Option ${oIdx + 1}`}
                    className={`flex-1 px-3 py-2 bg-gray-900/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-all text-sm ${
                      q.correctAnswerIndex === oIdx ? 'border-primary-500/50' : 'border-gray-700/50 focus:border-gray-600'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex gap-4 flex-wrap">
          <button
            type="button"
            onClick={addQuestion}
            className="px-6 py-3 border border-primary-500/30 text-primary-400 rounded-xl hover:bg-primary-500/10 transition-all font-medium"
          >
            + Add Question
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'draft')}
            disabled={submitting}
            className="px-6 py-3 border border-yellow-500/30 text-yellow-400 rounded-xl hover:bg-yellow-500/10 transition-all font-medium disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save as Draft'}
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'published')}
            disabled={submitting}
            className="flex-1 min-w-[200px] py-3 bg-gradient-to-r from-primary-600 to-purple-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-purple-500 disabled:opacity-50 transition-all shadow-lg shadow-primary-500/20"
          >
            {submitting ? 'Saving...' : isEdit ? 'Update Quiz' : 'Publish Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}