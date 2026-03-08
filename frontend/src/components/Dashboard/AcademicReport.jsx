import React from 'react';

import './AcademicReport.css';
import signatureImage from '../../assets/images/signature.jpg';

const AcademicReport = ({ profile, attendance, internals, granularMarks, placement }) => {
    // ── Helper: Calculate Mock CGPA ──
    const calculateCGPA = (pct) => {
        if (!pct) return '0.00';
        // Simple scaling for demonstration
        const gpa = (pct / 100) * 4.0;
        return gpa.toFixed(2);
    };

    const overallPct = Math.round(granularMarks?.overallPercentage ?? internals?.totalAverage ?? 0);
    const attPct = Math.round(attendance?.percentage ?? 0);
    const cgpa = calculateCGPA(overallPct);



    const printDate = new Date().toLocaleDateString('en-GB', {
        day: '2-digit', month: 'long', year: 'numeric'
    });

    return (
        <div className="academic-report-container">
            {/* ── Header ── */}
            <header className="report-header">
                <div className="institution-brand">
                    <h1>ACADEMIC REPORT CARD</h1>
                    <p>OFFICIAL DIGITAL TRANSCRIPT • AY 2023-24</p>
                </div>
                <div className="report-controls">
                    <button onClick={() => window.print()} className="print-btn" style={{
                        padding: '10px 20px', background: '#0f766e', color: 'white', border: 'none',
                        borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px'
                    }}>
                        <span>🖨️</span> PDF / Print Report
                    </button>
                </div>
            </header>

            {/* ── Student Identity ── */}
            <section className="student-identity-card">
                <div className="info-group">
                    <span className="info-label">Student Name</span>
                    <span className="info-value">{profile?.full_name || profile?.name || '—'}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Roll Number</span>
                    <span className="info-value">{profile?.roll_number || '—'}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Department</span>
                    <span className="info-value">{profile?.department || '—'}</span>
                </div>
                <div className="info-group">
                    <span className="info-label">Current Semester</span>
                    <span className="info-value">Semester {profile?.semester || '—'}</span>
                </div>
            </section>

            {/* ── Executive Summary ── */}
            <section className="report-summary-stats">
                <div className="stat-box">
                    <span className="stat-val" style={{ color: '#0d9488' }}>{cgpa}</span>
                    <span className="stat-label">Calculated CGPA</span>
                </div>
                <div className="stat-box">
                    <span className="stat-val" style={{ color: attPct >= 75 ? '#10b981' : '#f59e0b' }}>
                        {attPct}%
                    </span>
                    <span className="stat-label">Attendance Rate</span>
                </div>
                <div className="stat-box">
                    <span className="stat-val" style={{ color: placement?.eligible ? '#10b981' : '#ef4444' }}>
                        {placement?.eligible ? 'ELIGIBLE' : 'REVIEW'}
                    </span>
                    <span className="stat-label">Placement Status</span>
                </div>
            </section>

            <section className="analysis-section">
                <h3 className="section-title">📊 Subject Performance Analytics</h3>
                <div className="report-progress-container">
                    {(granularMarks?.subjects || []).length > 0 ? (
                        <div className="simple-progress-stack">
                            {(granularMarks?.subjects || []).map((sub, index) => {
                                const pct = Math.round(sub.percentage || 0);
                                const colorClass = pct >= 75 ? 'progress-success' : pct >= 50 ? 'progress-warning' : 'progress-danger';
                                return (
                                    <div key={sub._id || `sub-progress-${index}`} className="simple-progress-item">
                                        <div className="progress-info">
                                            <span className="subject-name">{sub.subjectName}</span>
                                            <span className={`percentage-value ${colorClass}`}>{pct}%</span>
                                        </div>
                                        <div className="progress-track">
                                            <div
                                                className={`progress-fill ${colorClass}`}
                                                style={{ width: `${pct}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="empty-chart-state">
                            <p>No analytics data available.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Detailed Statement ── */}
            <section className="statement-table-wrapper">
                <h3 className="section-title">📄 Combined Academic Statement</h3>
                <table className="statement-table">
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Attendance %</th>
                            <th>Internal Marks (25)</th>
                            <th>Performance Grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        {granularMarks?.subjects && granularMarks.subjects.length > 0 ? (
                            granularMarks.subjects.map((sub, idx) => {
                                const pct = Math.round(sub.percentage || 0);
                                const isExcellent = pct >= 80;
                                const isGood = pct >= 60;
                                const isPass = pct >= 40;
                                return (
                                    <tr key={idx}>
                                        <td style={{ fontWeight: 700 }}>{sub.subjectName}</td>
                                        <td>{pct >= 75 ? '🟢' : isPass ? '🟡' : '🔴'} {pct}%</td>
                                        <td>{Math.round(sub.grandTotal || 0)} / 25</td>
                                        <td>
                                            <span className="perf-pill" style={{
                                                background: isExcellent ? '#ecfdf5' : isGood ? '#eff6ff' : '#fff7ed',
                                                color: isExcellent ? '#047857' : isGood ? '#1d4ed8' : '#c2410c'
                                            }}>
                                                {isExcellent ? 'A+ EXCELLENT' : isGood ? 'B GOOD' : 'C AVERAGE'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>No records found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </section>

            {/* ── Footer ── */}
            <footer className="report-footer">
                <div className="verification-details">
                    <strong>Verification URL:</strong> https://academic-erp.edu/verify/{profile?.roll_number}<br />
                    <strong>Generated on:</strong> {printDate}
                </div>
                <div className="signature-section">
                    <img src={signatureImage} alt="Official Signature" className="official-signature-img" />
                    <div className="authorized-signatory-label">AUTHORIZED SIGNATORY</div>
                </div>
            </footer>
        </div>
    );
};

export default AcademicReport;
