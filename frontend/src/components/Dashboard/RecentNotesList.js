import React from 'react';
import { notesAPI } from '../../services/api';
import './DashboardComponents.css';

const RecentNotesList = ({ title, items, type }) => {
    const getNote = (item) => item.note_id;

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
        <div className="card recent-notes-card blue-accent">
            <h3>{title}</h3>

            <div className="recent-notes-list custom-scrollbar">
                {items.length === 0 ? (
                    <p className="no-recent-notes">No recent activity found.</p>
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
                                            {type === 'download'
                                                ? new Date(item.downloaded_at).toLocaleString()
                                                : new Date(item.viewed_at).toLocaleString()}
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
