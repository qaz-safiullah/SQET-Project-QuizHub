import { Router } from 'express';
import { authMiddleware, teacherOnly } from '../middleware/auth';
import {
  createQuizHandler,
  getTeacherQuizzes,
  getPublishedQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  toggleQuizStatus,
  submitQuiz,
  getSubmissions,
  getSubmissionsByQuiz,
  getMySubmissions,
  getSubmissionDetails,
} from '../controllers/quizController';

const router = Router();

router.post('/', authMiddleware, teacherOnly, createQuizHandler);
router.get('/teacher', authMiddleware, teacherOnly, getTeacherQuizzes);
router.get('/published', authMiddleware, getPublishedQuizzes);
router.get('/submissions/all', authMiddleware, teacherOnly, getSubmissions);
router.get('/submissions/my', authMiddleware, getMySubmissions);
router.get('/submissions/:submissionId/details', authMiddleware, getSubmissionDetails);
router.put('/:id', authMiddleware, teacherOnly, updateQuiz);
router.delete('/:id', authMiddleware, teacherOnly, deleteQuiz);
router.patch('/:id/status', authMiddleware, teacherOnly, toggleQuizStatus);
router.get('/:id', authMiddleware, getQuizById);
router.post('/submit', authMiddleware, submitQuiz);
router.get('/:quizId/submissions', authMiddleware, teacherOnly, getSubmissionsByQuiz);

export default router;
