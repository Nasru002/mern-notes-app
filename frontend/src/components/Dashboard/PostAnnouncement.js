import React, { useState } from 'react';
import { announcementAPI } from '../../services/api';
import './DashboardComponents.css';

const PostAnnouncement = () => {
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        message: '',
        type: 'info',
        audience: 'all'
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMsg('');

        try {
            await announcementAPI.create(formData);
            setSuccessMsg('Announcement posted successfully! 📢');
            setFormData({
                title: '',
                message: '',
                type: 'info',
                audience: 'all'
            });

            setTimeout(() => setSuccessMsg(''), 3000);
        } catch (err) {
            console.error('Post announcement error:', err);
            const errorMsg = err.response?.data?.error || err.message || 'Failed to post announcement.';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-card announcement-card">
            <div className="card-header">
                <h3>📢 Post Announcement</h3>
                <p className="subtitle">Notify students about updates</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {successMsg && <div className="alert alert-success">{successMsg}</div>}

            <form onSubmit={handleSubmit} className="upload-form">
                <div className="form-group">
                    <label>Announcement Title *</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        placeholder="e.g., Exam Schedule Released"
                    />
                </div>

                <div className="form-group">
                    <label>Message *</label>
                    <textarea
                        name="message"
                        rows="4"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        placeholder="Write your message..."
                    ></textarea>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Type</label>
                        <select name="type" value={formData.type} onChange={handleChange}>
                            <option value="info">📝 General Update</option>
                            <option value="alert">⚠️ Urgent Alert</option>
                            <option value="event">🎉 Event</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Audience</label>
                        <select name="audience" value={formData.audience} onChange={handleChange}>
                            <option value="all">👥 Everyone</option>
                            <option value="students">🎓 Students Only</option>
                            <option value="teachers">👨‍🏫 Teachers Only</option>
                        </select>
                    </div>
                </div>

                <button
                    type="submit"
                    className={`btn-submit-upload btn-announcement ${loading ? 'loading' : ''}`}
                    disabled={loading}
                >
                    {loading ? 'Posting...' : 'Post Now 📣'}
                </button>
            </form>
        </div>
    );
};

export default PostAnnouncement;
