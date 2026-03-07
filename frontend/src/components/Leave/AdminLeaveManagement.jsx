import React, { useState, useEffect } from 'react';
import leaveService from '../../services/leaveService';
import './Leave.css';

const AdminLeaveManagement = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [reviewData, setReviewData] = useState({
        status: 'Approved',
        teacherRemarks: ''
    });

    useEffect(() => {
        fetchRequests();
    }, [filter]);

    const fetchRequests = async () => {
        try {
            const res = await leaveService.getAllRequests(filter);
            if (res.success) {
                setRequests(res.data);
            }
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReviewClick = (leave) => {
        setSelectedLeave(leave);
        setReviewData({ status: 'Approved', teacherRemarks: '' });
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await leaveService.reviewLeave(selectedLeave._id, reviewData);
            if (res.success) {
                setSelectedLeave(null);
                fetchRequests();
            }
        } catch (error) {
            alert('Error reviewing request');
        }
    };

    return (
        <div className="leave-admin">
            <h2>Leave Approval Management</h2>
            <p>Review and manage student leave applications.</p>

            <div className="card" style={{ marginTop: '20px' }}>
                <div className="filter-bar" style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                    <button onClick={() => setFilter('')} className={`btn-sm ${filter === '' ? 'btn-primary' : ''}`}>All</button>
                    <button onClick={() => setFilter('Pending')} className={`btn-sm ${filter === 'Pending' ? 'btn-primary' : ''}`}>Pending</button>
                    <button onClick={() => setFilter('Approved')} className={`btn-sm ${filter === 'Approved' ? 'btn-primary' : ''}`}>Approved</button>
                </div>

                {loading ? (
                    <p>Loading requests...</p>
                ) : requests.length > 0 ? (
                    <div className="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Student Info</th>
                                    <th>Duration</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((leave) => (
                                    <tr key={leave._id}>
                                        <td>
                                            <div><strong>{leave.student_id?.full_name || 'N/A'}</strong></div>
                                            <div style={{ fontSize: '0.8rem', color: '#718096' }}>{leave.student_id?.roll_number} | {leave.student_id?.department}</div>
                                        </td>
                                        <td>
                                            {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                        </td>
                                        <td>{leave.reason}</td>
                                        <td>
                                            <span className={`status-badge ${leave.status === 'Approved' ? 'status-approved' : leave.status === 'Rejected' ? 'status-rejected' : 'status-pending'}`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td>
                                            {leave.status === 'Pending' ? (
                                                <button onClick={() => handleReviewClick(leave)} className="btn-sm btn-primary">Review</button>
                                            ) : (
                                                <span className="remarks-cell">{leave.teacherRemarks || 'No remarks'}</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p>No leave requests found.</p>
                )}
            </div>

            {selectedLeave && (
                <div className="review-modal-overlay">
                    <div className="review-modal card">
                        <h3>Review Leave Request</h3>
                        <p><strong>Student:</strong> {selectedLeave.student_id?.full_name}</p>
                        <p><strong>Reason:</strong> {selectedLeave.reason}</p>

                        <form onSubmit={handleReviewSubmit}>
                            <div className="form-group">
                                <label>Decision</label>
                                <select
                                    value={reviewData.status}
                                    onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}
                                    className="form-input"
                                    style={{ width: '100%', padding: '8px' }}
                                >
                                    <option value="Approved">Approve</option>
                                    <option value="Rejected">Reject</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Remarks</label>
                                <textarea
                                    value={reviewData.teacherRemarks}
                                    onChange={(e) => setReviewData({ ...reviewData, teacherRemarks: e.target.value })}
                                    placeholder="Optional remarks for student..."
                                />
                            </div>
                            <div className="admin-actions">
                                <button type="submit" className="btn-primary">Submit Decision</button>
                                <button type="button" onClick={() => setSelectedLeave(null)} className="btn-sm" style={{ background: '#e2e8f0' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminLeaveManagement;
