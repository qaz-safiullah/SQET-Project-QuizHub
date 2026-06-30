export interface IQuestion {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface IQuiz {
  title: string;
  description: string;
  questions: IQuestion[];
  createdBy: string;
  createdAt: Date;
}

export interface ISubmission {
  quizId: string;
  studentName: string;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  completedAt: Date;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: 'teacher' | 'student';
  createdAt: Date;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: 'teacher' | 'student';
}
