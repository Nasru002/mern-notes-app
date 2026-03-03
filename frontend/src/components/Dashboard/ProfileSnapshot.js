import React from 'react';
import './DashboardComponents.css';

const ProfileSnapshot = ({ user, overallAttendance }) => {
    if (!user) return null;

    return (
        <div className="dashboard-card profile-snapshot">
            <h3>Profile Snapshot</h3>

            <div className="snapshot-grid">
                <div className="snapshot-item">
                    <label>NAME</label>
                    <p>{user.full_name || user.username}</p>
                </div>

                <div className="snapshot-item highlight-border">
                    <label>ROLL NUMBER</label>
                    <p>{user.roll_number || 'Not set'}</p>
                </div>

                <div className="snapshot-item">
                    <label>DEPARTMENT</label>
                    <p>{user.department || 'Not set'}</p>
                </div>

                <div className="snapshot-item">
                    <label>SEMESTER / YEAR</label>
                    <p>
                        {user.semester ? `Semester ${user.semester}` : 'Not set'}
                        {user.semester ? ` • Year ${Math.ceil(user.semester / 2)}` : ''}
                    </p>
                </div>

                <div className="snapshot-item">
                    <label>EMAIL</label>
                    <p>{user.email}</p>
                </div>

                <div className="snapshot-item">
                    <label>PHONE</label>
                    <p>{user.phone || 'Not set'}</p>
                </div>

                <div className="snapshot-item">
                    <label>ADMISSION YEAR</label>
                    <p>{user.admission_year || 'Not set'}</p>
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
