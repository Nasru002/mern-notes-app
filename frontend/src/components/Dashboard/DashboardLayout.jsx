import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { marksAPI, authAPI } from '../../services/api';
import Topbar from './Topbar';
import Overview from './Overview';
import Attendance from './Attendance';
import InternalMarks from './InternalMarks';
import Placement from './Placement';
import AcademicReport from './AcademicReport';
import BrowseWizard from './BrowseWizard';
import AnnouncementDisplay from './AnnouncementDisplay';
import StudentSettings from './StudentSettings';
import UploadNote from './UploadNote';
import PostAnnouncement from './PostAnnouncement';
import AcademicMonitoring from './AcademicMonitoring';
import AdminDashboard from './AdminDashboard';
import StudentLeaveDashboard from '../Leave/StudentLeaveDashboard';
import AdminLeaveManagement from '../Leave/AdminLeaveManagement';
import './DashboardLayout.css';
import './StudentAcademicDashboard.css';

const DashboardLayout = ({ content }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isStudent, isTeacher, isAdmin, logout, updateUser } = useAuth();

    // Check if we are on a specific leave route from App.js props or window location
    const isLeaveRoute = window.location.pathname.includes('leave');
    const [activeTab, setActiveTab] = useState(
        isLeaveRoute ? (isStudent ? 'leave-dashboard' : 'leave-management') :
            (isAdmin ? 'admin-overview' : 'overview')
    );

    const [profile, setProfile] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [internals, setInternals] = useState(null);
    const [granularMarks, setGranularMarks] = useState(null);
    const [placement, setPlacement] = useState(null);
    const [recentDownloads, setRecentDownloads] = useState([]);
    const [recentViews, setRecentViews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const queryParam = id ? `?id=${id}` : '';

                if (isStudent || id) {
                    const promises = [
                        api.get(`/student/profile${queryParam}`),
                        api.get(`/student/attendance-summary${queryParam}`),
                        api.get(`/student/internal-summary${queryParam}`),
                        api.get(`/student/placement-status${queryParam}`),
                        marksAPI.getSummary(id || 'current')
                    ];

                    if (isStudent && !id) {
                        promises.push(authAPI.getRecentDownloads());
                        promises.push(authAPI.getRecentViews());
                    }

                    console.log("[Dashboard] Fetching data for student:", id || 'current');
                    const results = await Promise.allSettled(promises);

                    // Debug results in browser
                    console.log("[Dashboard] API Results:",
                        results.map((r, i) => ({
                            endpoint: promises[i]?.url || i,
                            status: r.status,
                            value: r.value?.data?.data || r.reason?.response?.data
                        }))
                    );

                    if (results[0].status === 'fulfilled') setProfile(results[0].value.data.data);
                    if (results[1].status === 'fulfilled') setAttendance(results[1].value.data.data);
                    if (results[2].status === 'fulfilled') setInternals(results[2].value.data.data);
                    if (results[3].status === 'fulfilled') setPlacement(results[3].value.data.data);
                    if (results[4].status === 'fulfilled') setGranularMarks(results[4].value.data.data);

                    if (isStudent && !id) {
                        if (results[5]?.status === 'fulfilled') setRecentDownloads(results[5].value.data);
                        if (results[6]?.status === 'fulfilled') setRecentViews(results[6].value.data);
                    }
                } else if ((isTeacher || isAdmin) && !id) {
                    // Teacher or Admin viewing their own dashboard
                    setProfile(user);
                }

                setError(null);
            } catch (err) {
                console.error('Dashboard Fetch Error', err);
                setError('Some information could not be loaded. Please check your connection.');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [id, isStudent, isTeacher, isAdmin, user]);

    const renderContent = () => {
        if (loading) {
            return (
                <div className="loading-container" style={{ margin: 'auto', textAlign: 'center' }}>
                    <div className="spinner"></div>
                    <h3>Loading Academic Modules…</h3>
                </div>
            );
        }

        if (error) {
            return (
                <div className="error-container">
                    <h2>⚠️ Oops!</h2>
                    <p>{error}</p>
                </div>
            );
        }

        if (content) return content;

        switch (activeTab) {
            case 'overview':
            case 'admin-overview':
                return <Overview profile={profile} attendance={attendance} internals={internals} placement={placement} granularMarks={granularMarks} recentDownloads={recentDownloads} recentViews={recentViews} isTeacher={isTeacher} isAdmin={isAdmin} setActiveTab={setActiveTab} user={user} />;
            case 'user-management':
            case 'content-management':
                return <AdminDashboard currentAdminTab={activeTab} />;
            case 'browse':
                return <BrowseWizard onBack={() => setActiveTab('overview')} />;
            case 'announcements':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {isTeacher && <PostAnnouncement />}
                        <AnnouncementDisplay user={user} />
                    </div>
                );
            case 'upload':
                return <UploadNote />;
            case 'manage-academic':
                return <AcademicMonitoring />;
            case 'attendance':
                return <Attendance attendance={attendance} />;
            case 'internal':
                return <InternalMarks internals={internals} granularMarks={granularMarks} />;
            case 'placement':
                return <Placement placement={placement} />;
            case 'report':
                return <AcademicReport profile={profile} attendance={attendance} internals={internals} granularMarks={granularMarks} placement={placement} />;
            case 'settings':
                return <StudentSettings user={user} onUpdate={(updatedUser) => { updateUser(updatedUser); alert('Profile updated!'); }} />;
            case 'leave-dashboard':
                return <StudentLeaveDashboard />;
            case 'leave-management':
                return <AdminLeaveManagement />;
            default:
                return <Overview profile={profile} attendance={attendance} internals={internals} placement={placement} granularMarks={granularMarks} recentDownloads={recentDownloads} recentViews={recentViews} isTeacher={isTeacher} isAdmin={isAdmin} setActiveTab={setActiveTab} user={user} />;
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-unified-layout">
            <Topbar activeTab={activeTab} setActiveTab={setActiveTab} isTeacher={isTeacher} isAdmin={isAdmin} handleLogout={handleLogout} />

            <div className="main-content-area">
                {/* ── Page Header ── */}
                <header className="dashboard-header" style={{ marginBottom: '24px' }}>
                    <div className="dashboard-header-left">
                        <h1>{isAdmin ? '🛠️ System Administration' : '📋 Digital Academic Profile'}</h1>
                        <p>{isAdmin ? 'Central Management & System Overview' : `Live view of marks, attendance & eligibility — ${profile?.name || 'Student'}`}</p>
                    </div>
                    <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span className="dashboard-badge" style={{ margin: 0 }}>🟢 Live Data</span>
                    </div>
                </header>

                <div className="module-content">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
