import React, { useState, useEffect } from 'react';
import { announcementAPI } from '../../services/api';
import './DashboardComponents.css';

const AnnouncementDisplay = ({ user }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                const res = await announcementAPI.getAll();
                setAnnouncements(res.data);
            } catch (error) {
                console.error('Error fetching announcements:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAnnouncements();
    }, [user]);

    if (loading) return <div className="announcement-card loading">Loading announcements...</div>;
    if (announcements.length === 0) return null;

    return (
        <div className="dashboard-card announcement-snapshot-section">
            <div className="section-header">
                <h3>📢 Announcements</h3>
            </div>
            <div className="snapshot-grid mt-4">
                {announcements.map(announcement => (
                    <div key={announcement._id} className="snapshot-item">
                        <label>
                            {announcement.type?.toUpperCase() || 'INFO'} • {new Date(announcement.created_at || announcement.createdAt).toLocaleDateString()}
                        </label>
                        <p style={{ fontWeight: 700, fontSize: '1.1rem', margin: '5px 0' }}>{announcement.title}</p>
                        <p style={{ fontSize: '0.9rem', color: '#4B5563', lineHeight: '1.4' }}>
                            {announcement.message || announcement.content}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnnouncementDisplay;
