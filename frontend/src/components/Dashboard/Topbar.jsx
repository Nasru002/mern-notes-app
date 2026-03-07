import React, { useState, useEffect } from 'react';
import './Topbar.css';

const Topbar = ({ activeTab, setActiveTab, isTeacher, isAdmin, handleLogout }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleTabClick = (tab) => {
        setActiveTab(tab);
        setIsMobileMenuOpen(false);
    };

    // Close mobile menu if window is resized to desktop view
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) {
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const renderNavLinks = () => {
        if (isAdmin) {
            return (
                <>
                    <li className={activeTab === 'admin-overview' ? 'active' : ''} onClick={() => handleTabClick('admin-overview')}>Dashboard</li>
                    <li className={activeTab === 'user-management' ? 'active' : ''} onClick={() => handleTabClick('user-management')}>Users</li>
                    <li className={activeTab === 'content-management' ? 'active' : ''} onClick={() => handleTabClick('content-management')}>Content</li>
                    <li className={activeTab === 'leave-management' ? 'active' : ''} onClick={() => handleTabClick('leave-management')}>Leave Management</li>
                </>
            );
        }

        if (isTeacher) {
            return (
                <>
                    <li className={activeTab === 'overview' ? 'active' : ''} onClick={() => handleTabClick('overview')}>Dashboard</li>
                    <li className={activeTab === 'upload' ? 'active' : ''} onClick={() => handleTabClick('upload')}>Upload Notes</li>
                    <li className={activeTab === 'announcements' ? 'active' : ''} onClick={() => handleTabClick('announcements')}>Announcements</li>
                    <li className={activeTab === 'manage-academic' ? 'active' : ''} onClick={() => handleTabClick('manage-academic')}>Academic Records</li>
                    <li className={activeTab === 'leave-management' ? 'active' : ''} onClick={() => handleTabClick('leave-management')}>Leave Management</li>
                    <li className={activeTab === 'settings' ? 'active' : ''} onClick={() => handleTabClick('settings')}>Settings</li>
                </>
            );
        }

        // Student Navigation
        return (
            <>
                <li className={activeTab === 'overview' ? 'active' : ''} onClick={() => handleTabClick('overview')}>Dashboard</li>
                <li className={activeTab === 'attendance' ? 'active' : ''} onClick={() => handleTabClick('attendance')}>Attendance</li>
                <li className={activeTab === 'internal' ? 'active' : ''} onClick={() => handleTabClick('internal')}>Internal Marks</li>
                <li className={activeTab === 'placement' ? 'active' : ''} onClick={() => handleTabClick('placement')}>Placement Eligibility</li>
                <li className={activeTab === 'report' ? 'active' : ''} onClick={() => handleTabClick('report')}>Academic Report</li>
                <li className={activeTab === 'leave-dashboard' ? 'active' : ''} onClick={() => handleTabClick('leave-dashboard')}>Apply Leave</li>
                <li className={activeTab === 'settings' ? 'active' : ''} onClick={() => handleTabClick('settings')}>Settings</li>
            </>
        );
    };

    return (
        <nav className="topbar">
            <div className="topbar-container">
                {/* Logo / Title */}
                <div className="topbar-brand">
                    <span className="brand-logo">🎓</span>
                    <span className="brand-text">Academic ERP</span>
                </div>

                {/* Hamburger Icon for Mobile */}
                <div className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`} onClick={toggleMobileMenu}>
                    <span className="bar"></span>
                    <span className="bar"></span>
                    <span className="bar"></span>
                </div>

                {/* Desktop Navigation Links */}
                <ul className={`nav-links ${isMobileMenuOpen ? 'mobile-active' : ''}`}>
                    {renderNavLinks()}
                    <li className="logout-btn-item">
                        <button className="btn-logout-nav" onClick={handleLogout}>Logout</button>
                    </li>
                </ul>
            </div>
        </nav>
    );
};

export default Topbar;
