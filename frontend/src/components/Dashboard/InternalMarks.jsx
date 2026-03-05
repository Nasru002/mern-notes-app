import React from 'react';
import './StudentAcademicDashboard.css';

const InternalMarks = ({ internals, granularMarks }) => {
    const { totalAverage } = internals || {};
    const overallPct = Math.round(granularMarks?.overallPercentage ?? totalAverage ?? 0);
    const passThreshold = 40; // 10/25 = 40%

    const pctColor = (pct) => {
        if (pct >= 60) return '#22c55e';
        if (pct >= 40) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* ── 4. Internal Summary ── */}
            <div className="premium-panel internals-card">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>📊</span>
                    Internal Marks Summary
                </h3>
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

            {/* ── 6. Precise Internal Mark Table ── */}
            <div className="premium-panel marks-table-container">
                <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontSize: '1.25rem' }}>📝</span>
                    Internal Mark Statement — 12 + 8 + 5 System
                </h3>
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
                                        <tr key={sub.subjectId || idx}>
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
    );
};

export default InternalMarks;
