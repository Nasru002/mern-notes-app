import React, { useState, useEffect } from 'react';
import { authAPI, departmentsAPI } from '../../services/api';
import './DashboardComponents.css';

const StudentSettings = ({ user, onUpdate }) => {
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: '',
        department: user?.department || '',
        semester: user?.semester || ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (user?.role === 'student') {
            loadDepartments();
        }
    }, [user]);

    const loadDepartments = async () => {
        try {
            const res = await departmentsAPI.getAll();
            setDepartments(res.data);
        } catch (error) {
            console.error('Error loading departments:', error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (formData.password && formData.password !== formData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        setLoading(true);
        try {
            // Only send fields that have values (or valid department/semester)
            const updateData = {};
            if (formData.password) updateData.password = formData.password;
            if (user.role === 'student') {
                if (formData.department) updateData.department = formData.department;
                if (formData.semester) updateData.semester = formData.semester;
            }

            const res = await authAPI.updateProfile(updateData);

            if (res.data.success) {
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
                if (onUpdate) onUpdate(res.data.user);
            }
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to update profile' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="settings-container">
            <h2 className="settings-title">⚙️ Profile Settings</h2>

            {message.text && (
                <div className={`message-banner ${message.type}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="settings-form">
                <div className="form-section">
                    <h3>Change Password</h3>
                    <div className="form-group">
                        <label>New Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Leave blank to keep current"
                            minLength="6"
                        />
                    </div>
                    <div className="form-group">
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm new password"
                        />
                    </div>
                </div>

                {user?.role === 'student' && (
                    <div className="form-section">
                        <h3>Academic Information</h3>
                        <p className="section-hint">Update this only if you have transferred or changed details.</p>

                        <div className="form-group">
                            <label>Department</label>
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept.name}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Semester</label>
                            <select
                                name="semester"
                                value={formData.semester}
                                onChange={handleChange}
                            >
                                <option value="">Select Semester</option>
                                {[1, 2, 3, 4, 5, 6].map(sem => (
                                    <option key={sem} value={sem}>Semester {sem}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}

                <button type="submit" className="btn-save-settings" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                </button>
            </form>
        </div>
    );
};

export default StudentSettings;
