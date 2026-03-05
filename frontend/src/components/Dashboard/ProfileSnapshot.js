import React from 'react';
import './DashboardComponents.css';

const ProfileSnapshot = ({ user, overallAttendance }) => {
    if (!user) return null;

    // Support both new API fields (from /student/profile) and auth context user fields
    const displayName = user.full_name || user.name || user.username || '—';
    const displayRoll = user.roll_number || user.registerNumber || 'Not set';
    const displayEmail = user.email || 'Not set';
    const displayPhone = user.phone || user.contact_number || 'Not set';
    const displayYear = user.admission_year || 'Not set';
    const displayDept = user.department || 'Not set';
    const displaySem = user.semester;

    return (
        <div className="dashboard-card profile-snapshot">
            <h3>Profile Snapshot</h3>

            <div className="snapshot-grid">
                <div className="snapshot-item">
                    <label>NAME</label>
                    <p>{displayName}</p>
                </div>

                <div className="snapshot-item highlight-border">
                    <label>ROLL NUMBER</label>
                    <p>{displayRoll}</p>
                </div>

                <div className="snapshot-item">
                    <label>DEPARTMENT</label>
                    <p>{displayDept}</p>
                </div>

                <div className="snapshot-item">
                    <label>SEMESTER / YEAR</label>
                    <p>
                        {displaySem ? `Semester ${displaySem}` : 'Not set'}
                        {displaySem ? ` • Year ${Math.ceil(displaySem / 2)}` : ''}
                    </p>
                </div>

                <div className="snapshot-item">
                    <label>EMAIL</label>
                    <p>{displayEmail}</p>
                </div>

                <div className="snapshot-item">
                    <label>PHONE</label>
                    <p>{displayPhone}</p>
                </div>

                <div className="snapshot-item">
                    <label>ADMISSION YEAR</label>
                    <p>{displayYear}</p>
                </div>

                <div className={`snapshot-item ${overallAttendance ? (Number(overallAttendance) < 65 ? 'status-danger' : (Number(overallAttendance) < 75 ? 'status-warning' : 'status-success')) : ''}`}>
                    <label>ATTENDANCE</label>
                    <p>{overallAttendance ? `${overallAttendance}%` : (user.attendance_percentage ? `${user.attendance_percentage}%` : 'Not set')}</p>
                </div>
            </div>
        </div>
    );
};

export default ProfileSnapshot;
