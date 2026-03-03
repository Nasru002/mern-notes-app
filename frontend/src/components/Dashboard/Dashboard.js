
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { notesAPI, departmentsAPI, authAPI } from '../../services/api';
import AnnouncementDisplay from './AnnouncementDisplay';
import RecentNotesList from './RecentNotesList';
import UploadNote from './UploadNote';
import PostAnnouncement from './PostAnnouncement';
import AdminDashboard from './AdminDashboard';
import BrowseNotesBanner from './BrowseNotesBanner';
import BrowseWizard from './BrowseWizard';
import StudentSettings from './StudentSettings';
import AcademicMonitoring from './AcademicMonitoring';
import './Dashboard.css';
import './DashboardComponents.css';

const Dashboard = () => {
    const { user, logout, isTeacher, isStudent, isAdmin, updateUser } = useAuth();
    const navigate = useNavigate();
    const filtersRef = useRef(null);
    const [notes, setNotes] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [recentDownloads, setRecentDownloads] = useState([]);
    const [recentViews, setRecentViews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isBrowsing, setIsBrowsing] = useState(false);
    const [filters, setFilters] = useState({
        department_id: '',
        subject_id: '',
        semester: '',
        search: ''
    });

    const [showSettings, setShowSettings] = useState(false);
    const [viewingEligibility, setViewingEligibility] = useState(false);

    // Wrap loadInitialData in useCallback to stabilize it for useEffect
    const loadInitialData = React.useCallback(async () => {
        try {
            const promises = [
                departmentsAPI.getAll(),
                notesAPI.getAll()
            ];

            // Only fetch stats for students
            if (isStudent) {
                promises.push(authAPI.getRecentDownloads());
                promises.push(authAPI.getRecentViews());
            }

            const results = await Promise.all(promises);
            const [deptRes, notesRes] = results;

            setDepartments(deptRes.data);
            setNotes(notesRes.data);

            if (isStudent) {
                if (results[2]) setRecentDownloads(results[2].data);
                if (results[3]) setRecentViews(results[3].data);
            }

        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, [isStudent]); // Stable dependencies

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);


    const handleUploadSuccess = async () => {
        // Refresh notes list after upload
        try {
            const res = await notesAPI.getAll(filters);
            setNotes(res.data);
        } catch (error) {
            console.error('Error refreshing notes:', error);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleFilterChange = async (filterName, value) => {
        const newFilters = { ...filters, [filterName]: value };
        setFilters(newFilters);

        // Load subjects when department changes
        if (filterName === 'department_id' && value) {
            try {
                const res = await departmentsAPI.getSubjects({ department_id: value });
                setSubjects(res.data);
            } catch (error) {
                console.error('Error loading subjects:', error);
            }
        }

        // Reload notes with new filters
        try {
            const res = await notesAPI.getAll(newFilters);
            setNotes(res.data);
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    };

    const handleDeleteNote = async (noteId, title) => {
        if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
            return;
        }

        try {
            await notesAPI.delete(noteId);
            // Remove from state
            setNotes(notes.filter(n => n.id !== noteId));
            alert('Note deleted successfully');
        } catch (error) {
            console.error('Delete note error:', error);
            alert('Failed to delete note: ' + (error.response?.data?.error || 'Unknown error'));
        }
    };

    // Removed unused scrollToFilters */

    const handleStartBrowsing = () => {
        setIsBrowsing(true);
        setShowSettings(false);
        setViewingEligibility(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleStopBrowsing = () => {
        setIsBrowsing(false);
    };

    const toggleSettings = () => {
        setShowSettings(!showSettings);
        setIsBrowsing(false);
        setViewingEligibility(false);
    };

    const handleProfileUpdate = (updatedUser) => {
        updateUser(updatedUser);
        loadInitialData();
        setShowSettings(false);
        alert('Profile updated successfully!');
    };

    const handlePreview = async (noteId, filename) => {
        // ... (keep existing implementation)
        try {
            const response = await notesAPI.getPreview(noteId);
            const file = new Blob([response.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL, '_blank');
        } catch (error) {
            console.error('Error previewing file:', error);
            alert('Failed to preview file.');
        }
    };

    const handleDownload = async (noteId, filename) => {
        // ... (keep existing implementation)
        try {
            const response = await notesAPI.getDownload(noteId);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename || 'download.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error('Error downloading file:', error);
            alert('Failed to download file.');
        }
    };


    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    if (showSettings) {
        return (
            <div className="dashboard">
                <header className="dashboard-header">
                    <div className="header-content">
                        <h1>⚙️ Settings</h1>
                        <div className="user-info">
                            <button onClick={() => setShowSettings(false)} className="btn-wizard-back">Back to Dashboard</button>
                        </div>
                    </div>
                </header>
                <main className="dashboard-main">
                    <StudentSettings user={user} onUpdate={handleProfileUpdate} />
                </main>
            </div>
        );
    }

    if (isStudent && isBrowsing) {
        // ... (existing wizard render)
        return (
            <div className="dashboard">
                <header className="dashboard-header">
                    <div className="header-content">
                        <h1>🎓 Browse Notes</h1>
                        <div className="user-info">
                            <span>{user?.username}</span>
                            <button onClick={handleLogout} className="btn-logout">Logout</button>
                        </div>
                    </div>
                </header>
                <main className="dashboard-main">
                    <BrowseWizard onBack={handleStopBrowsing} />
                </main>
            </div>
        );
    }

    if (viewingEligibility) {
        return (
            <div className="dashboard">
                <header className="dashboard-header">
                    <div className="header-content">
                        <h1>📊 Exam Eligibility</h1>
                        <div className="user-info">
                            <button onClick={() => setViewingEligibility(false)} className="btn-wizard-back">Back to Dashboard</button>
                        </div>
                    </div>
                </header>
                <main className="dashboard-main">
                    <AcademicMonitoring />
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="header-content">
                    <h1>📚 College Notes Sharing</h1>
                    <div className="user-info">
                        <span>Welcome, {user?.username}</span>
                        <span className="role-badge">{user?.role}</span>
                        <button onClick={toggleSettings} className="btn-settings" title="Settings">⚙️</button>
                        <button onClick={handleLogout} className="btn-logout">Logout</button>
                    </div>
                </div>
            </header>

            <main className="dashboard-main">
                {isAdmin && <AdminDashboard />}

                {isStudent && (
                    <div className="dashboard-top-section">
                        <h2 className="welcome-title">Welcome, {user?.full_name?.split(' ')[0] || user?.username}</h2>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p className="welcome-subtitle">Here is your academic overview and recent activity.</p>
                        </div>

                        <div className="dashboard-summary-grid" style={{ marginTop: '2rem', display: 'block' }}>
                            <div className="card text-center" style={{ padding: '40px', background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                                <h2>🎓 Digital Academic Profile</h2>
                                <p style={{ margin: '15px 0', color: '#334155', fontSize: '1.1rem' }}>Access your complete attendance, internal marks, and placement eligibility dashboard.</p>
                                <button
                                    onClick={() => navigate('/academic-profile')}
                                    style={{
                                        padding: '12px 24px',
                                        background: '#0ea5e9',
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '1.1rem',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        boxShadow: '0 2px 4px rgba(14, 165, 233, 0.3)'
                                    }}
                                >
                                    View Digital Profile ➔
                                </button>
                            </div>
                        </div>

                        <div className="dashboard-summary-grid" style={{ marginTop: '3rem' }}>
                            <RecentNotesList
                                title="Recently Downloaded Notes"
                                items={recentDownloads}
                                type="download"
                            />
                            <RecentNotesList
                                title="Recently viewed Notes"
                                items={recentViews}
                                type="view"
                            />
                        </div>

                        <div style={{ marginTop: '3rem' }}>
                            <AnnouncementDisplay user={user} />
                        </div>

                        <div style={{ marginTop: '3rem' }}>
                            <BrowseNotesBanner onBrowse={handleStartBrowsing} />
                        </div>
                    </div>
                )}

                {isTeacher && (
                    <div className="dashboard-top-section">
                        <h2 className="welcome-title">Welcome, Teacher {user?.username}</h2>
                        <p className="welcome-subtitle">Upload and manage course materials.</p>

                        <div className="teacher-actions-grid">
                            <UploadNote onUploadSuccess={handleUploadSuccess} />
                            <div className="dashboard-card" onClick={() => setViewingEligibility(true)} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', border: '2px dashed #0D9488' }}>
                                <span style={{ fontSize: '2rem' }}>📊</span>
                                <h3 style={{ margin: '10px 0 0 0' }}>Manage Eligibility</h3>
                                <p style={{ color: '#666', fontSize: '0.9rem' }}>Enter marks & attendance</p>
                            </div>
                            <PostAnnouncement />
                        </div>

                        <div style={{ marginTop: '3rem' }}>
                            {/* Announcements list remains inline for teacher visibility */}
                        </div>
                    </div>
                )}

                <div className="filters-section" ref={filtersRef}>
                    <div className="filters-header">
                        <h3>🔍 Filter Notes</h3>
                    </div>
                    <div className="filters-grid">
                        <div className="filter-group">
                            <label>Department</label>
                            <select
                                value={filters.department_id}
                                onChange={(e) => handleFilterChange('department_id', e.target.value)}
                            >
                                <option value="">All Departments</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept._id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Subject</label>
                            <select
                                value={filters.subject_id}
                                onChange={(e) => handleFilterChange('subject_id', e.target.value)}
                                disabled={!filters.department_id}
                            >
                                <option value="">All Subjects</option>
                                {subjects.map(subj => (
                                    <option key={subj.id} value={subj.id}>{subj.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Semester</label>
                            <select
                                value={filters.semester}
                                onChange={(e) => handleFilterChange('semester', e.target.value)}
                            >
                                <option value="">All Semesters</option>
                                {[1, 2, 3, 4, 5, 6].map(sem => (
                                    <option key={sem} value={sem}>Semester {sem}</option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Search</label>
                            <input
                                type="text"
                                placeholder="Search notes..."
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="notes-section">
                    <h3>📄 Available Notes ({notes.length})</h3>

                    {notes.length === 0 ? (
                        <div className="no-notes">
                            <p>No notes found. Try adjusting your filters.</p>
                        </div>
                    ) : (
                        <div className="notes-grid">
                            {notes.map(note => (
                                <div key={note.id} className="note-card">
                                    <div className="note-header">
                                        <h4>{note.title}</h4>
                                        {note.audio_filename && <span className="audio-badge">🎵 Audio</span>}
                                    </div>

                                    <p className="note-description">{note.description}</p>

                                    <div className="note-meta">
                                        <span>📚 {note.department_name}</span>
                                        <span>📖 {note.subject_name}</span>
                                        {note.semester && <span>📅 Sem {note.semester}</span>}
                                    </div>

                                    <div className="note-stats">
                                        <span>👤 {note.uploaded_by_name}</span>
                                        <span>⬇️ {note.download_count} downloads</span>
                                    </div>

                                    <div className="note-actions">
                                        <button
                                            onClick={() => handlePreview(note.id, note.original_filename)}
                                            className="btn-preview"
                                        >
                                            👁️ Preview
                                        </button>
                                        <button
                                            onClick={() => handleDownload(note.id, note.original_filename)}
                                            className="btn-download"
                                        >
                                            ⬇️ Download
                                        </button>
                                        {((isTeacher && note.uploaded_by === user?._id) || isAdmin) && (
                                            <button
                                                onClick={() => handleDeleteNote(note.id, note.title)}
                                                className="btn-delete-action"
                                                style={{ marginLeft: 'auto' }}
                                            >
                                                🗑️ Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
