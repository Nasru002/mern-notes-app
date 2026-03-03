import React from 'react';
import RecentNotesList from './RecentNotesList';
import AdminDashboard from './AdminDashboard';
import BrowseNotesBanner from './BrowseNotesBanner';
import AnnouncementDisplay from './AnnouncementDisplay';
import './StudentAcademicDashboard.css';

const Overview = ({ profile, recentDownloads, recentViews, isTeacher, isAdmin, setActiveTab, user }) => {
    if (isAdmin || isTeacher) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div className={`card profile-card ${isAdmin ? 'amber-accent' : 'green-accent'}`} style={{ gridColumn: '1 / -1' }}>
                    <div className="card-header">
                        <div className="card-icon blue">{isAdmin ? '🛠️' : '👨‍🏫'}</div>
                        <span className="card-title">{isAdmin ? 'System Admin Profile' : 'Teacher Profile'}</span>
                    </div>
                    <div className="profile-grid">
                        <div className="detail-item">
                            <span className="detail-label">Name</span>
                            <span className="detail-value">{profile?.name || profile?.full_name || profile?.username || '—'}</span>
                        </div>
                        {isTeacher && (
                            <div className="detail-item">
                                <span className="detail-label">Department</span>
                                <span className="detail-value">{profile?.department || '—'}</span>
                            </div>
                        )}
                        <div className="detail-item">
                            <span className="detail-label">Role</span>
                            <span className="detail-value" style={{ textTransform: 'capitalize' }}>{profile?.role || (isAdmin ? 'Admin' : 'Teacher')}</span>
                        </div>
                        <div className="detail-item" style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <p style={{ color: '#64748b' }}>
                                {isAdmin
                                    ? 'System-wide Administrative access. You can manage users, content, and academic records across all departments.'
                                    : 'Welcome to your Teacher Dashboard. Use the sidebar to upload notes, post announcements, and manage student academics.'}
                            </p>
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

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            {/* ── Tier 1: Profile Details ── */}
            <div className="card profile-card blue-accent">
                <div className="card-header">
                    <div className="card-icon blue">🧑‍🎓</div>
                    <span className="card-title">Student Information</span>
                </div>
                <div className="profile-grid">
                    <div className="detail-item">
                        <span className="detail-label">Full Name</span>
                        <span className="detail-value">{profile?.name || '—'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Register Number</span>
                        <span className="detail-value">{profile?.registerNumber || '—'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Department</span>
                        <span className="detail-value">{profile?.department || '—'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Semester</span>
                        <span className="detail-value">Semester {profile?.semester || '—'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Section</span>
                        <span className="detail-value">{profile?.section || '—'}</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Subjects Enrolled</span>
                        <span className="detail-value">{profile?.subjectsEnrolled || '—'}</span>
                    </div>
                </div>
            </div>

            {/* ── Tier 2: Features (Browse & Announcements) ── */}
            <div className="dashboard-grid">
                <BrowseNotesBanner onBrowse={() => setActiveTab('browse')} />
                <AnnouncementDisplay user={user} />
            </div>

            {/* ── Tier 3: History (Recently Downloaded & Viewed) ── */}
            <div className="dashboard-grid">
                <RecentNotesList
                    title="Recently Downloaded Notes"
                    items={recentDownloads || []}
                    type="download"
                />
                <RecentNotesList
                    title="Recently Viewed Notes"
                    items={recentViews || []}
                    type="view"
                />
            </div>
        </div>
    );
};

export default Overview;
