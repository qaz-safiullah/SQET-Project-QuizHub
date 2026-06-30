import { Request, Response } from 'express';
import { findQuizById, createQuiz, findTeacherQuizzes, updateQuizById, deleteQuizById } from '../models/Quiz';
import { createSubmission, findSubmissions, findSubmissionsByQuiz, findUserSubmissionForQuiz, findUserSubmissions, findSubmissionById } from '../models/Submission';
import { getModel } from '../models/dbProxy';

export const createQuizHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, questions, status, timePerQuestion } = req.body;
    if (!title || !description || !questions || questions.length === 0) {
      res.status(400).json({ error: 'Title, description, and at least one question are required' });
      return;
    }
    for (const q of questions) {
      if (!q.questionText || !q.options || q.options.length !== 4 || q.correctAnswerIndex === undefined) {
        res.status(400).json({ error: 'Each question must have text, 4 options, and a correctAnswerIndex' });
        return;
      }
      if (q.correctAnswerIndex < 0 || q.correctAnswerIndex > 3) {
        res.status(400).json({ error: 'correctAnswerIndex must be between 0 and 3' });
        return;
      }
    }
    const tpq = typeof timePerQuestion === 'number' && timePerQuestion >= 10 && timePerQuestion <= 600 ? timePerQuestion : 30;
    const quiz = await createQuiz({
      title, description, questions, timePerQuestion: tpq,
      createdBy: req.user?.email || 'unknown',
      createdById: req.user?.userId || 'unknown',
      status: status || 'draft',
    });
    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create quiz', details: (err as Error).message });
  }
};

export const getQuizzes = async (_req: Request, res: Response): Promise<void> => {
  try {
    const quizzes = await findTeacherQuizzes(_req.user?.userId || '');
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quizzes', details: (err as Error).message });
  }
};

export const getPublishedQuizzes = async (_req: Request, res: Response): Promise<void> => {
  try {
    const Quiz = getModel('Quiz');
    const quizzes = await Quiz.findWithSort({ status: 'published' }, { createdAt: -1 });
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quizzes', details: (err as Error).message });
  }
};

export const getTeacherQuizzes = async (req: Request, res: Response): Promise<void> => {
  try {
    const quizzes = await findTeacherQuizzes(req.user?.userId || '');
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quizzes', details: (err as Error).message });
  }
};

export const getQuizById = async (req: Request, res: Response): Promise<void> => {
  try {
    const quiz = await findQuizById(req.params.id);
    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }
    if (quiz.status === 'draft' && quiz.createdById !== req.user?.userId) {
      res.status(404).json({ error: 'Quiz not found' });
      return;
    }
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quiz', details: (err as Error).message });
  }
};

export const updateQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const quiz = await findQuizById(req.params.id);
    if (!quiz) { res.status(404).json({ error: 'Quiz not found' }); return; }
    if (quiz.createdById !== req.user?.userId) { res.status(403).json({ error: 'Not authorized' }); return; }
    const { title, description, questions, status, timePerQuestion } = req.body;
    if (questions) {
      if (questions.length === 0) {
        res.status(400).json({ error: 'At least one question is required' });
        return;
      }
      for (const q of questions) {
        if (!q.questionText || !q.options || q.options.length !== 4 || q.correctAnswerIndex === undefined) {
          res.status(400).json({ error: 'Each question must have text, 4 options, and a correctAnswerIndex' });
          return;
        }
        if (q.correctAnswerIndex < 0 || q.correctAnswerIndex > 3) {
          res.status(400).json({ error: 'correctAnswerIndex must be between 0 and 3' });
          return;
        }
      }
    }
    const update: Record<string, any> = {};
    if (title) update.title = title;
    if (description) update.description = description;
    if (questions) update.questions = questions;
    if (status) update.status = status;
    if (timePerQuestion !== undefined) {
      if (typeof timePerQuestion !== 'number' || timePerQuestion < 10 || timePerQuestion > 600) {
        res.status(400).json({ error: 'timePerQuestion must be between 10 and 600 seconds' });
        return;
      }
      update.timePerQuestion = timePerQuestion;
    }
    const updated = await updateQuizById(req.params.id, update);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update quiz', details: (err as Error).message });
  }
};

export const deleteQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const quiz = await findQuizById(req.params.id);
    if (!quiz) { res.status(404).json({ error: 'Quiz not found' }); return; }
    if (quiz.createdById !== req.user?.userId) { res.status(403).json({ error: 'Not authorized' }); return; }
    await deleteQuizById(req.params.id);
    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete quiz', details: (err as Error).message });
  }
};

export const toggleQuizStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const quiz = await findQuizById(req.params.id);
    if (!quiz) { res.status(404).json({ error: 'Quiz not found' }); return; }
    if (quiz.createdById !== req.user?.userId) { res.status(403).json({ error: 'Not authorized' }); return; }
    const newStatus = quiz.status === 'draft' ? 'published' : 'draft';
    if (newStatus === 'published') {
      if (!quiz.questions || quiz.questions.length === 0) {
        res.status(400).json({ error: 'Cannot publish a quiz with no questions' });
        return;
      }
      for (const q of quiz.questions) {
        if (!q.questionText || !q.options || q.options.length !== 4 || q.correctAnswerIndex === undefined || q.correctAnswerIndex < 0 || q.correctAnswerIndex > 3) {
          res.status(400).json({ error: 'All questions must be valid before publishing' });
          return;
        }
      }
    }
    const updated = await updateQuizById(req.params.id, { status: newStatus });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle status', details: (err as Error).message });
  }
};

export const submitQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const { quizId, answers } = req.body;
    if (!quizId || !answers) {
      res.status(400).json({ error: 'quizId and answers are required' });
      return;
    }
    const quiz = await findQuizById(quizId);
    if (!quiz) { res.status(404).json({ error: 'Quiz not found' }); return; }
    if (quiz.status !== 'published') { res.status(400).json({ error: 'Quiz is not published' }); return; }
    if (answers.length !== quiz.questions.length) {
      res.status(400).json({ error: 'Answer count must match question count' });
      return;
    }
    const existing = await findUserSubmissionForQuiz(quizId, req.user?.userId || '');
    if (existing) {
      res.status(400).json({ error: 'You have already attempted this quiz' });
      return;
    }
    let score = 0;
    const answerDetails = quiz.questions.map((q: any, i: number) => ({
      questionText: q.questionText,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      selectedIndex: answers[i],
      isCorrect: answers[i] === q.correctAnswerIndex,
    }));
    quiz.questions.forEach((q: any, i: number) => {
      if (answers[i] === q.correctAnswerIndex) score++;
    });
    const total = quiz.questions.length;
    const percentage = Math.round((score / total) * 100);
    const submission = await createSubmission({
      quizId, userId: req.user?.userId || '', studentName: req.user?.email || 'anonymous',
      answers, score, total, percentage,
    });
    res.status(201).json({ score, total, percentage, submissionId: submission._id, answerDetails });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit quiz', details: (err as Error).message });
  }
};

export const getSubmissions = async (_req: Request, res: Response): Promise<void> => {
  try {
    const submissions = await findSubmissions();
    const Quiz = getModel('Quiz');
    const User = getModel('User');
    const results = [];
    for (const s of submissions) {
      const quiz = await Quiz.findById(s.quizId);
      const user = await User.findById(s.userId);
      results.push({
        ...s,
        studentName: user ? user.name : s.studentName,
        quizId: quiz ? { _id: quiz._id, title: quiz.title } : { _id: s.quizId, title: 'Unknown' },
      });
    }
    results.sort((a: any, b: any) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submissions', details: (err as Error).message });
  }
};

export const getSubmissionsByQuiz = async (req: Request, res: Response): Promise<void> => {
  try {
    const submissions = await findSubmissionsByQuiz(req.params.quizId);
    const User = getModel('User');
    const results = [];
    for (const s of submissions) {
      const user = await User.findById(s.userId);
      results.push({ ...s, studentName: user ? user.name : s.studentName });
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submissions', details: (err as Error).message });
  }
};

export const getMySubmissions = async (req: Request, res: Response): Promise<void> => {
  try {
    const submissions = await findUserSubmissions(req.user?.userId || '');
    const Quiz = getModel('Quiz');
    const results = [];
    for (const s of submissions) {
      const quiz = await Quiz.findById(s.quizId);
      results.push({
        ...s,
        quizTitle: quiz ? quiz.title : 'Unknown',
        totalQuestions: quiz ? quiz.questions.length : 0,
      });
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submissions', details: (err as Error).message });
  }
};

export const getSubmissionDetails = async (req: Request, res: Response): Promise<void> => {
  try {
    const submission = await findSubmissionById(req.params.submissionId);
    if (!submission) { res.status(404).json({ error: 'Submission not found' }); return; }
    if (submission.userId !== req.user?.userId && req.user?.role !== 'teacher') {
      res.status(403).json({ error: 'Not authorized' }); return;
    }
    const Quiz = getModel('Quiz');
    const quiz = await Quiz.findById(submission.quizId);
    if (!quiz) { res.status(404).json({ error: 'Quiz not found' }); return; }
    const answerDetails = quiz.questions.map((q: any, i: number) => ({
      questionText: q.questionText,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      selectedIndex: submission.answers[i] !== undefined ? submission.answers[i] : -1,
      isCorrect: submission.answers[i] === q.correctAnswerIndex,
    }));
    res.json({ submission, quiz: { title: quiz.title, description: quiz.description }, answerDetails });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch details', details: (err as Error).message });
  }
};
