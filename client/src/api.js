import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const login = async (username, password) => {
  const response = await axios.post(`${API_URL}/login`, { username, password });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
};

export const getTree = async () => {
  const response = await api.get('/tree');
  return response.data;
};

export const getFile = async (path) => {
  const response = await api.get('/file', { params: { path } });
  return response.data;
};

export const saveFile = async (path, content) => {
  await api.post('/file', { path, content });
};

export const createFile = async (path, type) => {
  await api.post('/create', { path, type });
};

export const deleteFile = async (path) => {
  await api.post('/delete', { path });
};

export const renameFile = async (oldPath, newPath) => {
  await api.post('/rename', { oldPath, newPath });
};

export const uploadFile = async (path, file) => {
  const formData = new FormData();
  formData.append('path', path);
  formData.append('file', file);
  await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getDownloadUrl = (path) => {
  const token = localStorage.getItem('token');
  return `${API_URL}/download?path=${encodeURIComponent(path)}&token=${encodeURIComponent(token)}`;
};
