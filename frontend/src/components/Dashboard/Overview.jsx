import React, { useState, useEffect } from 'react';
import BrowseNotesBanner from './BrowseNotesBanner';
import AnnouncementDisplay from './AnnouncementDisplay';
import AcademicProgressChart from './AcademicProgressChart';
import QuickActions from './QuickActions';
import RecentNotesList from './RecentNotesList';
import AdminDashboard from './AdminDashboard';
import { notesAPI } from '../../services/api';
import './StudentAcademicDashboard.css';

const Overview = ({ profile, attendance, internals, placement, granularMarks, recentDownloads, recentViews, isTeacher, isAdmin, setActiveTab, user }) => {
    // Debug props in browser console
    console.log("[Overview] Props received:", { profile, attendance, internals, placement, granularMarks });

    const [notesCount, setNotesCount] = useState(0);
    const [latestNotes, setLatestNotes] = useState([]);

    // Fetch notes count for the 4th summary card and get recent global notes
    useEffect(() => {
        if (!isAdmin && !isTeacher) {
            const fetchNotesData = async () => {
                try {
                    const res = await notesAPI.getAll();
                    const allNotes = res.data || [];
                    setNotesCount(allNotes.length);
                    // Sort by newest first and grab top 5
                    const sorted = allNotes.sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt));
                    setLatestNotes(sorted.slice(0, 5));
                } catch (err) {
                    console.error("Error fetching notes data:", err);
                }
            };
            fetchNotesData();
        }
    }, [isAdmin, isTeacher]);

    if (isAdmin || isTeacher) {
        return (
            <div className="premium-dashboard-wrapper">
                {/* ── Dashboard Hero Section (Teacher/Admin) ── */}
                <div className={`premium-hero-card ${isAdmin ? 'amber-hero' : 'green-hero'}`}>
                    <div className="hero-content">
                        <div className="hero-greeting">
                            <h2>{isAdmin ? 'System Administrator' : 'Welcome back, Professor'} <span>{profile?.name || profile?.full_name || profile?.username || '—'}</span> 👋</h2>
                            <p>
                                {isAdmin
                                    ? 'System-wide Administrative access. Manage users, content, and academic records.'
                                    : 'Manage your student academics, notes, and announcements from your dedicated dashboard.'}
                            </p>
                        </div>
                        <div className="hero-badges">
                            <div className="hero-badge">
                                <span className="badge-icon">{isAdmin ? '🛠️' : '👨‍🏫'}</span>
                                <span className="badge-text" style={{ textTransform: 'capitalize' }}>
                                    {profile?.role || (isAdmin ? 'Admin' : 'Teacher')}
                                </span>
                            </div>
                            {isTeacher && profile?.department && (
                                <div className="hero-badge">
                                    <span className="badge-icon">🏛️</span>
                                    <span className="badge-text">{profile.department}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Profile Details Grid ── */}
                <div className="premium-panel">
                    <h3 className="panel-title">Your Profile Information</h3>
                    <div className="profile-details-grid">
                        <div className="detail-item">
                            <span className="detail-label">Full Name</span>
                            <span className="detail-value">{profile?.name || profile?.full_name || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Username / ID</span>
                            <span className="detail-value">{profile?.username || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Email Address</span>
                            <span className="detail-value">{profile?.email || '—'}</span>
                        </div>
                        {isTeacher && (
                            <div className="detail-item">
                                <span className="detail-label">Department</span>
                                <span className="detail-value">{profile?.department || '—'}</span>
                            </div>
                        )}
                        <div className="detail-item">
                            <span className="detail-label">Account Role</span>
                            <span className="detail-value" style={{ textTransform: 'capitalize' }}>
                                {profile?.role || (isAdmin ? 'Admin' : 'Teacher')}
                            </span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Status</span>
                            <span className="detail-value text-success">● Active Account</span>
                        </div>
                    </div>
                </div>

                {!isAdmin && (
                    <div className="dashboard-grid">
                        <BrowseNotesBanner onBrowse={() => setActiveTab('browse')} />
                        <AnnouncementDisplay user={user} />
                    </div>
                )}

                {isAdmin && (
                    <div style={{ marginTop: '10px' }}>
                        <AdminDashboard currentAdminTab="admin-overview" />
                    </div>
                )}
            </div>
        );
    }

    // --- Student View Calculations ---
    const { percentage: attPct, status: attStatus } = attendance || {};
    const overallPct = Math.round(granularMarks?.overallPercentage ?? internals?.totalAverage ?? 0);
    const passThreshold = 40;
    const { status: placeStatus } = placement || {};

    return (
        <div className="premium-dashboard-wrapper">
            {/* ── Dashboard Hero Session ── */}
            <div className="premium-hero-card">
                <div className="hero-content">
                    <div className="hero-greeting">
                        <h2>Welcome back, <span>{profile?.full_name || profile?.name || profile?.username || 'Student'}</span> 👋</h2>
                        <p>Here’s what’s happening with your academic progress in <strong>Semester {profile?.semester || '—'}</strong>.</p>
                    </div>
                    <div className="hero-badges">
                        <div className="hero-badge">
                            <span className="badge-icon">🏷️</span>
                            <span className="badge-text">{profile?.roll_number || 'Roll No. Not Set'}</span>
                        </div>
                        <div className="hero-badge">
                            <span className="badge-icon">🏛️</span>
                            <span className="badge-text">{profile?.department || 'Department Not Set'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Premium Stat Cards Grid ── */}
            <div className="premium-stats-grid">
                {/* 1. Attendance Card */}
                <div className="premium-stat-card border-green clickable" onClick={() => setActiveTab('attendance')}>
                    <div className="stat-header">
                        <span className="stat-icon bg-green">📅</span>
                        <span className="stat-title">Overall Attendance</span>
                    </div>
                    <div className="stat-body">
                        <span className="stat-value text-green">{attPct || 0}%</span>
                        <div className={`stat-pill ${attStatus === 'Eligible' ? 'bg-success text-success' : 'bg-danger text-danger'}`}>
                            {attStatus === 'Eligible' ? '✅ ELIGIBLE' : `⚠️ ${attStatus?.toUpperCase() || 'DEFICIT'}`}
                        </div>
                    </div>
                </div>

                {/* 2. Internal Marks Card */}
                <div className="premium-stat-card border-amber clickable" onClick={() => setActiveTab('internal')}>
                    <div className="stat-header">
                        <span className="stat-icon bg-amber">📊</span>
                        <span className="stat-title">Internal Average</span>
                    </div>
                    <div className="stat-body">
                        <span className="stat-value text-amber">{overallPct}%</span>
                        <div className={`stat-pill ${overallPct >= passThreshold ? 'bg-success text-success' : 'bg-danger text-danger'}`}>
                            {overallPct >= passThreshold ? '✅ ON TRACK' : '⛔ BELOW MINIMUM'}
                        </div>
                    </div>
                </div>

                {/* 3. Notes Available Card */}
                <div className="premium-stat-card border-blue clickable" onClick={() => setActiveTab('browse')}>
                    <div className="stat-header">
                        <span className="stat-icon bg-blue">📚</span>
                        <span className="stat-title">Available Notes</span>
                    </div>
                    <div className="stat-body">
                        <span className="stat-value text-blue">{notesCount}</span>
                        <div className="stat-pill bg-info text-info">
                            Browse Library →
                        </div>
                    </div>
                </div>

                {/* 4. Placement Card */}
                <div className="premium-stat-card border-purple clickable" onClick={() => setActiveTab('placement')}>
                    <div className="stat-header">
                        <span className="stat-icon bg-purple">🎯</span>
                        <span className="stat-title">Placement Status</span>
                    </div>
                    <div className="stat-body">
                        <span className={`stat-value ${placeStatus === 'Eligible' ? 'text-success' : 'text-danger'}`} style={{ fontSize: '1.8rem' }}>
                            {placeStatus === 'Eligible' ? 'Eligible' : 'Reviewing'}
                        </span>
                        <div className={`stat-pill ${placeStatus === 'Eligible' ? 'bg-success text-success' : 'bg-warning text-warning'}`}>
                            {placeStatus === 'Eligible' ? '✅ VERIFIED' : '⏳ PENDING'}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Middle Grid: Progress & Actions ── */}
            <div className="premium-middle-grid">
                <div className="premium-panel chart-panel">
                    <h3 className="panel-title">Academic Progress Overview</h3>
                    <div style={{ minHeight: '350px' }}>
                        <AcademicProgressChart user={user} data={granularMarks} />
                    </div>
                </div>

                <div className="premium-actions-stack">
                    <QuickActions setActiveTab={setActiveTab} />
                    <AnnouncementDisplay user={user} />
                </div>
            </div>

            {/* ── Bottom Section: Notes & History ── */}
            <div className="premium-bottom-stack">
                <BrowseNotesBanner onBrowse={() => setActiveTab('browse')} />

                <div className="premium-history-grid">
                    <RecentNotesList
                        title="Global Latest Uploads"
                        items={latestNotes}
                        type="upload"
                    />
                    <RecentNotesList
                        title="Your Study History"
                        items={recentDownloads || []}
                        type="download"
                    />
                </div>
            </div>
        </div>
    );
};

export default Overview;
