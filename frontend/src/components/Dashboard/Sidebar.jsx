import React from 'react';
import {
    FaUserCircle,
    FaCalendarCheck,
    FaChartBar,
    FaBullseye,
    FaFileAlt,
    FaSearch,
    FaBullhorn,
    FaCog,
    FaUpload,
    FaUsers,
    FaList
} from 'react-icons/fa';
import './DashboardLayout.css';

const Sidebar = ({ activeTab, setActiveTab, isTeacher, isAdmin }) => {
    let menuItems = [];

    if (isAdmin) {
        menuItems = [
            { id: 'admin-overview', label: 'Admin Overview', icon: <FaUserCircle /> },
            { id: 'user-management', label: 'User Management', icon: <FaUsers /> },
            { id: 'content-management', label: 'Content Management', icon: <FaList /> },
            { id: 'manage-academic', label: 'Manage Academic', icon: <FaChartBar /> },
            { id: 'settings', label: 'Settings', icon: <FaCog /> }
        ];
    } else if (isTeacher) {
        menuItems = [
            { id: 'overview', label: 'Overview', icon: <FaUserCircle /> },
            { id: 'upload', label: 'Upload Notes', icon: <FaUpload /> },
            { id: 'manage-academic', label: 'Manage Academic', icon: <FaChartBar /> },
            { id: 'announcements', label: 'Announcements', icon: <FaBullhorn /> },
            { id: 'browse', label: 'Browse Notes', icon: <FaSearch /> },
            { id: 'settings', label: 'Settings', icon: <FaCog /> }
        ];
    } else {
        menuItems = [
            { id: 'overview', label: 'Overview', icon: <FaUserCircle /> },
            { id: 'browse', label: 'Browse Notes', icon: <FaSearch /> },
            { id: 'announcements', label: 'Announcements', icon: <FaBullhorn /> },
            { id: 'attendance', label: 'Attendance', icon: <FaCalendarCheck /> },
            { id: 'internal', label: 'Internal Marks', icon: <FaChartBar /> },
            { id: 'placement', label: 'Placement Eligibility', icon: <FaBullseye /> },
            { id: 'report', label: 'Academic Report', icon: <FaFileAlt /> },
            { id: 'settings', label: 'Settings', icon: <FaCog /> }
        ];
    }

    return (
        <div className="sidebar-container">
            <div className="sidebar-header">
                🎓 ERP Dashboard
            </div>
            <div className="sidebar-nav">
                {menuItems.map(item => (
                    <div
                        key={item.id}
                        className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(item.id)}
                    >
                        <span className="sidebar-item-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Sidebar;
