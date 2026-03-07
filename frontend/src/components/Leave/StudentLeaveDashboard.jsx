import React, { useState, useEffect } from 'react';
import leaveService from '../../services/leaveService';
import './Leave.css'; // I'll create this next

const StudentLeaveDashboard = () => {
    const [leaves, setLeaves] = useState([]);
    const [formData, setFormData] = useState({
        start_date: '',
        end_date: '',
        reason: ''
    });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await leaveService.getMyHistory();
            if (res.success) {
                setLeaves(res.data);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        try {
            const res = await leaveService.applyLeave(formData);
            if (res.success) {
                setMessage({ type: 'success', text: 'Application submitted!' });
                setFormData({ start_date: '', end_date: '', reason: '' });
                fetchHistory();
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.response?.data?.error || 'Error submitting application';
            setMessage({ type: 'error', text: errorMsg });
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Approved': return 'status-approved';
            case 'Rejected': return 'status-rejected';
            default: return 'status-pending';
        }
    };

    return (
        <div className="leave-dashboard">
            <h2>Student Leave Management</h2>

            <div className="leave-grid">
                <div className="leave-form-container card">
                    <h3>Apply for Leave</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Start Date</label>
                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>End Date</label>
                            <input
                                type="date"
                                name="end_date"
                                value={formData.end_date}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Reason</label>
                            <textarea
                                name="reason"
                                value={formData.reason}
                                onChange={handleInputChange}
                                placeholder="Brief reason for leave..."
                                required
                            />
                        </div>
                        <button type="submit" className="btn-primary">Submit Application</button>
                        {message.text && (
                            <p className={`message ${message.type}`}>{message.text}</p>
                        )}
                    </form>
                </div>

                <div className="leave-history card">
                    <h3>My Leave History</h3>
                    {loading ? (
                        <p>Loading history...</p>
                    ) : leaves.length > 0 ? (
                        <div className="table-responsive">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Duration</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        <th>Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaves.map((leave) => (
                                        <tr key={leave._id}>
                                            <td>
                                                {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                            </td>
                                            <td>{leave.reason}</td>
                                            <td>
                                                <span className={`status-badge ${getStatusClass(leave.status)}`}>
                                                    {leave.status}
                                                </span>
                                            </td>
                                            <td className="remarks-cell">{leave.teacherRemarks || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p>No leave requests found.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentLeaveDashboard;
