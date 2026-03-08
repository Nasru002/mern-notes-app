import React from 'react';
import './StudentAcademicDashboard.css';

const Attendance = ({ attendance }) => {
    const { percentage: attPct, status: attStatus, details: attDetails, subjectsBreakdown: attSubjects } = attendance || {};

    const attColor = (pct) => {
        if (pct >= 75) return '#22c55e';
        if (pct >= 65) return '#f59e0b';
        return '#ef4444';
    };

    const statusBadge = (status) => {
        if (status === 'Eligible') return { bg: '#dcfce7', color: '#166534', border: '#bbf7d0', label: '✅ Eligible' };
        if (status === 'Warning') return { bg: '#fef9c3', color: '#78350f', border: '#fde68a', label: '⚠️ Warning' };
        return { bg: '#fee2e2', color: '#991b1b', border: '#fecaca', label: '❌ Defaulter' };
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* ── Attendance Summary Card ── */}
            <div className="premium-panel">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>📅</span>
                    Attendance Summary
                </h3>
                <div className="score-ring-wrap">
                    <div>
                        <div className="att-big-pct" style={{ color: attColor(attPct || 0) }}>
                            {attPct || 0}%
                        </div>
                        <div className="internal-score-lbl">Overall Attendance</div>
                    </div>
                </div>
                <div className="progress-wrapper">
                    <div className="progress-header">
                        <span>Progress towards 75%</span>
                        <span>{Math.min(attPct || 0, 100)}%</span>
                    </div>
                    <div className="progress-bar-container">
                        <div className="progress-fill"
                            style={{ width: `${Math.min(attPct || 0, 100)}%`, backgroundColor: attColor(attPct || 0) }} />
                    </div>
                </div>
                <div className="att-stats-row">
                    <div className="att-stat">
                        <span className="att-stat-val" style={{ color: '#22c55e' }}>{attDetails?.presentCount || 0}</span>
                        <span className="att-stat-lbl">Present</span>
                    </div>
                    <div className="att-stat">
                        <span className="att-stat-val" style={{ color: '#ef4444' }}>{attDetails?.absentCount || 0}</span>
                        <span className="att-stat-lbl">Absent</span>
                    </div>
                    <div className="att-stat">
                        <span className="att-stat-val">{attDetails?.totalClasses || 0}</span>
                        <span className="att-stat-lbl">Total</span>
                    </div>
                </div>
                <div className={`status-badge ${attStatus === 'Eligible' ? 'success' : attStatus === 'Warning' ? 'warning' : 'danger'}`}>
                    {attStatus === 'Eligible' ? '✅' : '⚠️'} {attStatus || 'N/A'}
                </div>
            </div>

            {/* ── Subject-wise Attendance Table ── */}
            <div className="premium-panel marks-table-container">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>🗓️</span>
                    Subject-wise Attendance Overview
                </h3>
                {attSubjects && attSubjects.length > 0 ? (
                    <div className="table-responsive">
                        <table className="marks-table granular">
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th><span className="col-group-label">Classes</span>Total Held</th>
                                    <th><span className="col-group-label">Present</span>Days</th>
                                    <th><span className="col-group-label">Absent</span>Days</th>
                                    <th className="highlight-col"><span className="col-group-label">Attendance</span>%</th>
                                    <th className="total-col"><span className="col-group-label">Eligibility</span>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attSubjects.map((sub, idx) => {
                                    const badge = statusBadge(sub.status);
                                    return (
                                        <tr key={sub.subjectId || `att-${idx}`}>
                                            <td className="sub-name">{sub.subjectName}</td>
                                            <td>{sub.total ?? '—'}</td>
                                            <td style={{ color: '#22c55e', fontWeight: 700 }}>{sub.present ?? '—'}</td>
                                            <td style={{ color: '#ef4444', fontWeight: 700 }}>{sub.absent ?? '—'}</td>
                                            <td className="highlight-cell">
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                    <span style={{ fontWeight: 800, color: attColor(sub.percentage) }}>{sub.percentage}%</span>
                                                    <div style={{ width: '60px', height: '5px', background: '#e2e8f0', borderRadius: '99px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${Math.min(sub.percentage, 100)}%`, height: '100%', background: attColor(sub.percentage), borderRadius: '99px' }} />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="total-col">
                                                <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 700, background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
                                                    {badge.label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state-marks">
                        <div className="empty-icon">📭</div>
                        <p>No subject-wise attendance data available yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;
