import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('quiz_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const url = err.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('quiz_token');
        localStorage.removeItem('quiz_user');
        window.location.href = '/';
      }
    }
    return Promise.reject(err);
  },
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then((r) => r.data),
  register: (name: string, email: string, password: string, role: 'teacher' | 'student') =>
    api.post('/auth/register', { name, email, password, role }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const quizApi = {
  create: (data: { title: string; description: string; status?: string; questions: { questionText: string; options: string[]; correctAnswerIndex: number }[] }) =>
    api.post('/quizzes', data).then((r) => r.data),
  getTeacherQuizzes: () => api.get('/quizzes/teacher').then((r) => r.data),
  getPublished: () => api.get('/quizzes/published').then((r) => r.data),
  getById: (id: string) => api.get(`/quizzes/${id}`).then((r) => r.data),
  update: (id: string, data: any) => api.put(`/quizzes/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/quizzes/${id}`).then((r) => r.data),
  toggleStatus: (id: string) => api.patch(`/quizzes/${id}/status`).then((r) => r.data),
  submit: (data: { quizId: string; answers: number[] }) =>
    api.post('/quizzes/submit', data).then((r) => r.data),
  getSubmissions: () => api.get('/quizzes/submissions/all').then((r) => r.data),
  getMySubmissions: () => api.get('/quizzes/submissions/my').then((r) => r.data),
  getSubmissionDetails: (submissionId: string) => api.get(`/quizzes/submissions/${submissionId}/details`).then((r) => r.data),
  getSubmissionsByQuiz: (quizId: string) => api.get(`/quizzes/${quizId}/submissions`).then((r) => r.data),
};

export default api;
