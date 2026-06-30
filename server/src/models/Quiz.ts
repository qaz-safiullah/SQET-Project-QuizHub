import { getModel } from './dbProxy';

export interface IQuestion {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface IQuiz {
  _id: string;
  title: string;
  description: string;
  questions: IQuestion[];
  timePerQuestion: number;
  createdBy: string;
  createdById: string;
  status: 'draft' | 'published';
  createdAt: Date;
}

function QuizModel() {
  return getModel('Quiz');
}

export const findQuizzes = () => QuizModel().findWithSort({}, { createdAt: -1 });
export const findTeacherQuizzes = (createdById: string) => QuizModel().findWithSort({ createdById }, { createdAt: -1 });
export const findPublishedQuizzes = () => QuizModel().findWithSort({ status: 'published' }, { createdAt: -1 });
export const findQuizById = (id: string) => QuizModel().findById(id);
export const createQuiz = (data: Record<string, any>) => QuizModel().create(data);
export const updateQuizById = (id: string, update: Record<string, any>) => QuizModel().updateOne({ _id: id }, { $set: update });
export const deleteQuizById = (id: string) => QuizModel().deleteMany({ _id: id });
export const clearQuizzes = () => QuizModel().deleteMany({});

export default QuizModel;
