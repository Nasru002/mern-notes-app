import React from 'react';
import './DashboardComponents.css';

const BrowseNotesBanner = ({ onBrowse }) => {
    return (
        <div className="premium-browse-banner">
            <div className="banner-content-left">
                <div className="banner-header">
                    <span className="banner-icon">🎓</span>
                    <h3>Browse Notes by Department</h3>
                </div>
                <p className="banner-description">
                    Use the step-by-step flow to select your department, semester, and subject to view notes.
                </p>
            </div>
            <div className="banner-content-right">
                <button onClick={onBrowse} className="btn-start-browsing">
                    Start Browsing &rarr;
                </button>
            </div>
        </div>
    );
};

export default BrowseNotesBanner;
