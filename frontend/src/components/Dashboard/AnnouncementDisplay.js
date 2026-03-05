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

    if (loading) return <div className="card loading" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading announcements...</div>;
    if (announcements.length === 0) return (
        <div className="premium-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 className="panel-title" style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ color: '#F43F5E', fontSize: '1.25rem' }}>📢</span>
                Announcements
            </h3>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', border: '1px dashed #cbd5e1', background: '#f8fafc', margin: '1rem 0' }}>
                <p className="no-recent-notes" style={{ margin: 0, padding: '2rem', fontWeight: 500 }}>No active announcements.</p>
            </div>
        </div>
    );

    return (
        <div className="premium-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 className="panel-title" style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ color: '#F43F5E', fontSize: '1.25rem' }}>📢</span>
                Announcements
            </h3>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem' }} className="custom-scrollbar">
                {announcements.map(announcement => (
                    <div key={announcement._id} style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderLeft: '4px solid #F43F5E',
                        borderRadius: '8px',
                        padding: '1.25rem',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                    }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                            {announcement.type?.toUpperCase() || 'INFO'} • {new Date(announcement.created_at || announcement.createdAt).toLocaleDateString()}
                        </div>
                        <p style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0F172A', margin: '0 0 0.5rem 0' }}>{announcement.title}</p>
                        <p style={{ fontSize: '0.85rem', color: '#4B5563', lineHeight: '1.5', margin: 0 }}>
                            {announcement.message || announcement.content}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnnouncementDisplay;
