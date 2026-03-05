import React from 'react';
import { notesAPI } from '../../services/api';
import './DashboardComponents.css';

const RecentNotesList = ({ title, items, type }) => {

    // If it's a history item (download/view), the actual note is nested inside note_id.
    // If it's 'upload', the item itself is the note object.
    const getNote = (item) => type === 'upload' ? item : item.note_id;

    const getDisplayDate = (item, note) => {
        if (type === 'download') return new Date(item.downloaded_at).toLocaleString();
        if (type === 'view') return new Date(item.viewed_at).toLocaleString();
        return new Date(note.created_at || note.createdAt).toLocaleDateString();
    };

    const handlePreview = (note) => {
        if (note && note._id) {
            window.open(notesAPI.getPreviewUrl(note._id), '_blank');
        }
    };

    const handleDownload = (note) => {
        if (note && note._id) {
            window.open(notesAPI.getDownloadUrl(note._id), '_blank');
        }
    };

    return (
        <div className="premium-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 className="panel-title" style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>{title}</h3>

            <div className="recent-notes-list custom-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
                {items.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <span style={{ fontSize: '2.5rem', marginBottom: '0.75rem', opacity: 0.5 }}>📭</span>
                        <p style={{ margin: 0, fontWeight: 500 }}>No recent activity found.</p>
                    </div>
                ) : (
                    items.map((item, index) => {
                        const note = getNote(item);
                        if (!note) return null;

                        return (
                            <div key={index} className="recent-note-item">
                                <div className="recent-note-icon">
                                    📄
                                </div>

                                <div className="recent-note-content">
                                    <h4 className="recent-note-title">{note.title}</h4>

                                    <div className="recent-note-meta">
                                        <span className="meta-icon">📚</span>
                                        <span className="meta-text">{note.subject_name || 'Subject'}</span>

                                        <span className="meta-icon">📂</span>
                                        <span className="meta-text">{note.department_name || 'Department'}</span>

                                        <span className="meta-icon">🕒</span>
                                        <span className="meta-text">
                                            {getDisplayDate(item, note)}
                                        </span>
                                    </div>

                                    <p className="recent-note-unit">{note.description?.substring(0, 50)}</p>

                                    <div className="recent-note-actions">
                                        <button
                                            className="btn-recent-action btn-preview"
                                            onClick={() => handlePreview(note)}
                                        >
                                            Preview
                                        </button>
                                        <button
                                            className="btn-recent-action btn-download"
                                            onClick={() => handleDownload(note)}
                                        >
                                            Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default RecentNotesList;
