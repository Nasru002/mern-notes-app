import React from 'react';
import './EligibilityCard.css'; // We'll create this CSS next

const EligibilityCard = ({ subject, attendance, marks, status: backendStatus, overallAttendance }) => {

    const calculateRealStatus = () => {
        const pct = Number(overallAttendance);
        const mks = Number(marks);

        if (pct < 65 || mks < 10) return 'NOT_ELIGIBLE';
        if (pct < 75) return 'WARNING';
        return 'ELIGIBLE';
    };

    const status = calculateRealStatus();

    const getStatusText = (status) => {
        switch (status) {
            case 'ELIGIBLE': return 'Eligible for Exam';
            case 'WARNING': return 'Warning: Low Overall Attendance';
            case 'NOT_ELIGIBLE': return Number(overallAttendance) < 65 ? 'Not Eligible (Low Attendance)' : 'Not Eligible (Low Marks)';
            default: return 'Unknown Status';
        }
    };

    return (
        <div className="eligibility-card">
            <div className="card-header">
                <h3>{subject}</h3>
                <span className={`status-badge status-${status.toLowerCase()}`}>
                    {getStatusText(status)}
                </span>
            </div>

            <div className="metric-group">
                <div className="metric-item">
                    <div className="metric-label-row">
                        <span className="metric-label">
                            Attendance <span className="reference-text">(Reference Only)</span>
                        </span>
                        <span className="metric-value-text">{attendance}%</span>
                    </div>
                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${Math.min(attendance, 100)}%`,
                                background: attendance < 65 ? '#f56565' : (attendance < 75 ? '#ecc94b' : '#48bb78')
                            }}
                        ></div>
                    </div>
                </div>

                <div className="metric-item">
                    <div className="metric-label-row">
                        <span className="metric-label">Internal Marks</span>
                        <span className="metric-value-text">{marks} / 25</span>
                    </div>
                    <div className="progress-track">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${Math.min((marks / 25) * 100, 100)}%`,
                                background: marks < 10 ? '#f56565' : 'linear-gradient(90deg, #4fd1c5 0%, #38b2ac 100%)'
                            }}
                        ></div>
                    </div>
                </div>
            </div>

            {status === 'NOT_ELIGIBLE' && (
                <div className="card-footer-alert alert-critical">
                    ⚠️ CRITICAL: Contact HOD immediately.
                </div>
            )}
            {status === 'WARNING' && (
                <div className="card-footer-alert alert-warning-box">
                    💡 Action Required: Improve attendance.
                </div>
            )}
        </div>
    );
};

export default EligibilityCard;
