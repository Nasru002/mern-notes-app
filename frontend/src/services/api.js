import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE,
    withCredentials: true, // Important for session cookies
    headers: {
        'Content-Type': 'application/json'
    }
});

// Authentication API
export const authAPI = {
    login: (roll_number, password) =>
        api.post('/login', { roll_number, password }),

    logout: () =>
        api.post('/logout'),

    getCurrentUser: () =>
        api.get('/user'),

    getStats: () =>
        api.get('/user/stats'),

    getRecentDownloads: () =>
        api.get('/user/history/downloads'),

    getRecentViews: () =>
        api.get('/user/history/views'),

    updateProfile: (data) =>
        api.put('/profile', data)
};

// Departments API
export const departmentsAPI = {
    getAll: () =>
        api.get('/departments'),

    getSubjects: (params) =>
        api.get('/subjects', { params }),

    addSubject: (data) =>
        api.post('/subjects', data)
};

// Announcements API
export const announcementAPI = {
    getAll: () =>
        api.get('/announcements'),

    create: (data) =>
        api.post('/announcements', data)
};

// Notes API
export const notesAPI = {
    upload: (formData) =>
        api.post('/notes/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }),

    getAll: (params) =>
        api.get('/notes', { params }),

    getById: (id) =>
        api.get(`/notes/${id}`),

    getPreview: (id) =>
        api.get(`/notes/${id}/preview`, { responseType: 'blob' }),

    getDownload: (id) =>
        api.get(`/notes/${id}/download`, { responseType: 'blob' }),

    // Legacy support if needed, but we encourage using the blob methods above
    getPreviewUrl: (id) =>
        `${API_BASE}/notes/${id}/preview`,

    getDownloadUrl: (id) =>
        `${API_BASE}/notes/${id}/download`,

    getAudioUrl: (id) =>
        `${API_BASE}/notes/${id}/audio`,

    delete: (id) =>
        api.delete(`/notes/${id}`)
};

// Admin API
export const adminAPI = {
    getStats: () =>
        api.get('/admin/stats'),

    getAllUsers: () =>
        api.get('/admin/users'),

    deleteUser: (id) =>
        api.delete(`/admin/users/${id}`),

    createUser: (userData) =>
        api.post('/admin/users', userData),

    updateUser: (id, userData) =>
        api.put(`/admin/users/${id}`, userData),

    toggleUserBlock: (id) =>
        api.put(`/admin/users/${id}/block`),

    deleteNote: (id) =>
        api.delete(`/admin/notes/${id}`),

    deleteAnnouncement: (id) =>
        api.delete(`/admin/announcements/${id}`)
};

// Academic Eligibility API
export const academicAPI = {
    updateRecord: (data) =>
        api.post('/academic/update', data),

    getStudentStatus: () =>
        api.get('/academic/student/my-status'),

    getReport: (params) =>
        api.get('/academic/report', { params }), // params: department, semester, status

    getSubjects: (params) =>
        api.get('/academic/subjects', { params }), // params: department, semester

    getStudents: (params) =>
        api.get('/academic/students', { params }), // params: department, semester

    deleteRecord: (id) =>
        api.delete(`/academic/records/${id}`)
};

// Marks API
export const marksAPI = {
    add: (data) =>
        api.post('/marks/add', data),

    update: (id, data) =>
        api.put(`/marks/update/${id}`, data),

    getByStudentId: (studentId) =>
        api.get(`/marks/student/${studentId}`),

    getSummary: (studentId) =>
        api.get(`/marks/summary/${studentId}`)
};

export default api;
