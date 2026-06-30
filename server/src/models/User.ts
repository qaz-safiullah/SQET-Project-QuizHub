import bcrypt from 'bcryptjs';
import { getModel } from './dbProxy';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: 'teacher' | 'student';
  createdAt: Date;
}

function UserModel() {
  return getModel('User');
}

export const findUserByEmail = (email: string) => UserModel().findOne({ email });
export const findUserById = (id: string) => UserModel().findById(id);
export const createUser = async (data: { name: string; email: string; password: string; role: 'teacher' | 'student' }) => {
  const hashed = await bcrypt.hash(data.password, 10);
  return UserModel().create({ ...data, password: hashed });
};
export const comparePassword = async (plain: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(plain, hashed);
};

export default UserModel;
