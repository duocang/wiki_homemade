import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const getTree = async () => {
    const response = await axios.get(`${API_URL}/tree`);
    return response.data;
};

export const getFile = async (path) => {
    const response = await axios.get(`${API_URL}/file`, { params: { path } });
    return response.data;
};

export const saveFile = async (path, content) => {
    await axios.post(`${API_URL}/file`, { path, content });
};

export const createFile = async (path, type) => {
    await axios.post(`${API_URL}/create`, { path, type });
};

export const deleteFile = async (path) => {
    await axios.post(`${API_URL}/delete`, { path });
};

export const renameFile = async (oldPath, newPath) => {
    await axios.post(`${API_URL}/rename`, { oldPath, newPath });
};

export const uploadFile = async (path, file) => {
    const formData = new FormData();
    formData.append('path', path);
    formData.append('file', file);
    await axios.post(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

export const getDownloadUrl = (path) => {
    return `${API_URL}/download?path=${encodeURIComponent(path)}`;
};

