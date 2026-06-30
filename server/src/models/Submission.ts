import { getModel } from './dbProxy';

export interface ISubmission {
  _id: string;
  quizId: string;
  userId: string;
  studentName: string;
  answers: number[];
  score: number;
  total: number;
  percentage: number;
  completedAt: Date;
}

function SubmissionModel() {
  return getModel('Submission');
}

export const findSubmissions = () => SubmissionModel().findWithPopulate({}, { completedAt: -1 });
export const findSubmissionsByQuiz = (quizId: string) => SubmissionModel().find({ quizId });
export const findSubmissionById = (id: string) => SubmissionModel().findById(id);
export const findUserSubmissionForQuiz = (quizId: string, userId: string) => SubmissionModel().findOne({ quizId, userId });
export const findUserSubmissions = (userId: string) => SubmissionModel().findWithSort({ userId }, { completedAt: -1 });
export const createSubmission = (data: Record<string, any>) => SubmissionModel().create(data);
export const findSubmissionsPopulated = () => SubmissionModel().find({});
export const clearSubmissions = () => SubmissionModel().deleteMany({});

export default SubmissionModel;
