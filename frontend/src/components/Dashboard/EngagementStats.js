import React from 'react';
import './DashboardComponents.css';

const EngagementStats = ({ stats, user, onToggleEligibility }) => {
    return (
        <div className="dashboard-card engagement-stats">
            <h3>Engagement Stats</h3>

            <div className="stats-grid">
                <div className="stats-item">
                    <label>TOTAL DOWNLOADS</label>
                    <p className="stat-value">{stats.downloads || 0}</p>
                </div>

                <div className="stats-item">
                    <label>NOTES PREVIEWED</label>
                    <p className="stat-value">{stats.views || 0}</p>
                </div>

                <div className="stats-item">
                    <label>MEMBER SINCE</label>
                    <p className="stat-text">
                        {(user?.created_at || user?.createdAt) ? new Date(user.created_at || user.createdAt).toLocaleDateString() : 'Unknown'}
                    </p>
                </div>

                <div className="stats-item">
                    <label>PREFERRED DEPARTMENT</label>
                    <p className="stat-text">
                        {user?.department || 'Not set'}
                    </p>
                </div>

                <div className="stats-item highlight-clickable" onClick={() => onToggleEligibility && onToggleEligibility()}>
                    <label>EXAM ELIGIBILITY</label>
                    <p className="stat-text" style={{ color: '#0D9488', fontWeight: 'bold' }}>
                        Click to Check Status
                    </p>
                </div>
            </div>
        </div>
    );
};

export default EngagementStats;
