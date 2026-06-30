export interface User {
  id: string;
  name: string;
  email: string;
  role: 'teacher' | 'student';
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface AnswerDetail {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface Quiz {
  _id: string;
  title: string;
  description: string;
  questions: Question[];
  timePerQuestion: number;
  createdBy: string;
  createdById: string;
  status: 'draft' | 'published';
  createdAt: string;
}

export interface Submission {
  _id: string;
  quizId: Quiz | { _id: string; title: string };
  userId: string;
  studentName: string;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  completedAt: string;
  quizTitle?: string;
  totalQuestions?: number;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  submissionId: string;
  answerDetails?: AnswerDetail[];
}

export interface SubmissionDetail {
  submission: Submission;
  quiz: { title: string; description: string };
  answerDetails: AnswerDetail[];
}
