import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api, { marksAPI } from '../../services/api';
import './StudentAcademicDashboard.css';

const StudentAcademicDashboard = () => {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [internals, setInternals] = useState(null);
    const [granularMarks, setGranularMarks] = useState(null);
    const [placement, setPlacement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const queryParam = id ? `?id=${id}` : '';
                const [profileRes, attRes, intRes, placeRes, granularRes] = await Promise.all([
                    api.get(`/student/profile${queryParam}`),
                    api.get(`/student/attendance-summary${queryParam}`),
                    api.get(`/student/internal-summary${queryParam}`),
                    api.get(`/student/placement-status${queryParam}`),
                    marksAPI.getSummary(id || 'current')
                ]);
                setProfile(profileRes.data.data);
                setAttendance(attRes.data.data);
                setInternals(intRes.data.data);
                setPlacement(placeRes.data.data);
                setGranularMarks(granularRes.data.data);
                setError(null);
            } catch (err) {
                console.error('Dashboard Fetch Error', err);
                setError(err.response?.data?.message || 'Failed to load academic profile.');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [id]);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <h3>Loading Academic Profile…</h3>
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

    const { percentage: attPct, status: attStatus, details: attDetails, subjectsBreakdown: attSubjects } = attendance || {};
    const { totalAverage } = internals || {};
    const { status: placeStatus, metrics, rulesApplied } = placement || {};
    const overallPct = Math.round(granularMarks?.overallPercentage ?? totalAverage ?? 0);
    const passThreshold = 40; // 10/25 = 40%

    const attColor = (pct) => {
        if (pct >= 75) return '#22c55e';
        if (pct >= 65) return '#f59e0b';
        return '#ef4444';
    };

    const pctColor = (pct) => {
        if (pct >= 60) return '#22c55e';
        if (pct >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const statusBadge = (status) => {
        if (status === 'Eligible') return { bg: '#dcfce7', color: '#166534', border: '#bbf7d0', label: '✅ Eligible' };
        if (status === 'Warning') return { bg: '#fef9c3', color: '#78350f', border: '#fde68a', label: '⚠️ Warning' };
        return { bg: '#fee2e2', color: '#991b1b', border: '#fecaca', label: '❌ Defaulter' };
    };

    return (
        <div className="academic-dashboard-container">

            {/* ── Page Header ── */}
            <header className="dashboard-header">
                <div className="dashboard-header-left">
                    <h1>📋 Digital Academic Profile</h1>
                    <p>Live view of marks, attendance &amp; eligibility — {profile?.name || 'Student'}</p>
                </div>
                <span className="dashboard-badge">🟢 Live Data</span>
            </header>

            <div className="dashboard-grid">

                {/* ── 1. Student Details ── */}
                <div className="card profile-card">
                    <div className="card-header">
                        <div className="card-icon blue">🧑‍🎓</div>
                        <span className="card-title">Student Information</span>
                    </div>
                    <div className="profile-grid">
                        <div className="detail-item">
                            <span className="detail-label">Full Name</span>
                            <span className="detail-value">{profile?.name || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Register Number</span>
                            <span className="detail-value">{profile?.registerNumber || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Department</span>
                            <span className="detail-value">{profile?.department || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Semester</span>
                            <span className="detail-value">Semester {profile?.semester || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Section</span>
                            <span className="detail-value">{profile?.section || '—'}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Subjects Enrolled</span>
                            <span className="detail-value">{profile?.subjectsEnrolled || '—'}</span>
                        </div>
                    </div>
                </div>

                {/* ── 2. Placement Eligibility ── */}
                <div className="card placement-card">
                    <div className="card-header">
                        <div className="card-icon purple">🎯</div>
                        <span className="card-title">Placement Eligibility</span>
                    </div>
                    <div className={`eligibility-pill ${placeStatus === 'Eligible' ? 'eligible' : 'not-eligible'}`}>
                        {placeStatus === 'Eligible' ? '✅' : '❌'} {placeStatus || 'Not Determined'}
                    </div>
                    <div className="metrics-row">
                        <div className="metric">
                            <span className="metric-val" style={{ color: attColor(metrics?.attendancePercentage) }}>
                                {metrics?.attendancePercentage ?? '—'}%
                            </span>
                            <span className="metric-lbl">Attendance<br />(req. {rulesApplied?.requiredAttendance ?? 75}%)</span>
                        </div>
                        <div className="metric">
                            <span className="metric-val" style={{ color: pctColor(metrics?.internalAverage) }}>
                                {metrics?.internalAverage ?? '—'}%
                            </span>
                            <span className="metric-lbl">Internal Avg<br />(req. {rulesApplied?.requiredInternalAverage ?? 50}%)</span>
                        </div>
                        <div className="metric">
                            <span className="metric-val">{metrics?.activeArrears ?? 0}</span>
                            <span className="metric-lbl">Arrears<br />(max {rulesApplied?.maxArrearsAllowed ?? 0})</span>
                        </div>
                    </div>
                </div>

                {/* ── 3. Attendance Summary Card ── */}
                <div className="card attendance-card">
                    <div className="card-header">
                        <div className="card-icon green">📅</div>
                        <span className="card-title">Attendance Summary</span>
                    </div>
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

                {/* ── 4. Internal Summary ── */}
                <div className="card internals-card">
                    <div className="card-header">
                        <div className="card-icon amber">📊</div>
                        <span className="card-title">Internal Marks Summary</span>
                    </div>
                    <div className="score-ring-wrap">
                        <div>
                            <div className="internal-big-score" style={{ color: pctColor(overallPct) }}>
                                {overallPct}%
                            </div>
                            <div className="internal-score-lbl">Overall Internal Average</div>
                        </div>
                    </div>
                    <div className="progress-wrapper">
                        <div className="progress-header">
                            <span>Progress (out of 25 marks)</span>
                            <span style={{ color: pctColor(overallPct) }}>{overallPct}%</span>
                        </div>
                        <div className="progress-bar-container">
                            <div className="progress-fill"
                                style={{ width: `${overallPct}%`, backgroundColor: pctColor(overallPct) }} />
                        </div>
                    </div>
                    <div className={`status-badge ${overallPct >= passThreshold ? 'success' : 'danger'}`}>
                        {overallPct >= passThreshold ? '✅ On Track' : '⛔ Below Minimum (Need ≥ 10/25)'}
                    </div>
                </div>

                {/* ── 5. Subject-wise Attendance Table ── */}
                <div className="card marks-table-container">
                    <div className="card-header">
                        <div className="card-icon green">🗓️</div>
                        <span className="card-title">Subject-wise Attendance Overview</span>
                    </div>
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
                                            <tr key={sub.subjectId || `att-row-${idx}`}>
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

                {/* ── 6. Precise Internal Mark Table ── */}
                <div className="card marks-table-container">
                    <div className="card-header">
                        <div className="card-icon blue">📝</div>
                        <span className="card-title">Internal Mark Statement — 12 + 8 + 5 System</span>
                    </div>
                    {granularMarks?.subjects && granularMarks.subjects.length > 0 ? (
                        <div className="table-responsive">
                            <table className="marks-table granular">
                                <thead>
                                    <tr>
                                        <th>Subject</th>
                                        <th><span className="col-group-label">CIA Exams</span>CIA 1 / 50</th>
                                        <th><span className="col-group-label">CIA Exams</span>CIA 2 / 50</th>
                                        <th><span className="col-group-label">Model Exam</span>Model / 75</th>
                                        <th className="highlight-col"><span className="col-group-label">Weighted</span>Academic / 12</th>
                                        <th><span className="col-group-label">Assignment</span>Assign / 8</th>
                                        <th><span className="col-group-label">Regularity</span>Reg / 5</th>
                                        <th className="total-col"><span className="col-group-label">Grand Total</span>Total / 25</th>
                                        <th><span className="col-group-label">Result</span>%</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {granularMarks.subjects.map((sub, idx) => {
                                        const total = Math.round(sub.grandTotal || 0);
                                        const pct = Math.round(sub.percentage || 0);
                                        const isLow = total < 10;
                                        return (
                                            <tr key={sub.subjectId || `mark-row-${idx}`}>
                                                <td className="sub-name">{sub.subjectName}</td>
                                                <td>{Math.round(sub.cia1 || 0)}</td>
                                                <td>{Math.round(sub.cia2 || 0)}</td>
                                                <td>{Math.round(sub.model || 0)}</td>
                                                <td className="highlight-cell">{Math.round(sub.academicTotal || 0)}</td>
                                                <td>{Math.round(sub.assignment || 0)}</td>
                                                <td>{Math.round(sub.regularity || 0)}</td>
                                                <td className="total-col" style={isLow ? { color: '#dc2626', background: '#fef2f2' } : {}}>
                                                    {total} / 25 {isLow && <span style={{ fontSize: '0.7rem' }}>⚠️</span>}
                                                </td>
                                                <td>
                                                    <span style={{
                                                        display: 'inline-block', padding: '2px 10px', borderRadius: '50px',
                                                        fontSize: '0.8rem', fontWeight: '700',
                                                        background: pct >= 60 ? '#dcfce7' : pct >= 40 ? '#fef9c3' : '#fee2e2',
                                                        color: pct >= 60 ? '#166534' : pct >= 40 ? '#78350f' : '#991b1b',
                                                    }}>
                                                        {pct}%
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
                            <p>No internal marks have been recorded yet.<br />Please contact your faculty for updates.</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default StudentAcademicDashboard;
