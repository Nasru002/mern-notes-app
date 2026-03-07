import api from './api';

const leaveService = {
    // Student endpoints
    applyLeave: async (leaveData) => {
        const response = await api.post('/leaves/apply', leaveData);
        return response.data;
    },

    getMyHistory: async () => {
        const response = await api.get('/leaves/my-history');
        return response.data;
    },

    // Admin/Teacher endpoints
    getAllRequests: async (status = '') => {
        const response = await api.get(`/leaves/all${status ? `?status=${status}` : ''}`);
        return response.data;
    },

    reviewLeave: async (leaveId, reviewData) => {
        const response = await api.put(`/leaves/review/${leaveId}`, reviewData);
        return response.data;
    }
};

export default leaveService;
