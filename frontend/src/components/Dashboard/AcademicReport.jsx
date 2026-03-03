import React from 'react';
import Overview from './Overview';
import Attendance from './Attendance';
import InternalMarks from './InternalMarks';
import Placement from './Placement';
import './StudentAcademicDashboard.css';

const AcademicReport = ({ profile, attendance, internals, granularMarks, placement }) => {
    return (
        <div className="academic-report-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>📝 Complete Academic Report</h2>
                <button
                    onClick={() => window.print()}
                    style={{
                        padding: '8px 16px',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}>
                    🖨️ Print Report
                </button>
            </div>

            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                <Overview profile={profile} />
                <Placement placement={placement} />
                <Attendance attendance={attendance} />
                <InternalMarks internals={internals} granularMarks={granularMarks} />
            </div>
        </div>
    );
};

export default AcademicReport;
