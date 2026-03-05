import React from 'react';
import './StudentAcademicDashboard.css';

const Placement = ({ placement }) => {
    const { status: placeStatus, metrics, rulesApplied } = placement || {};

    const pctColor = (pct) => {
        if (pct >= 60) return '#22c55e';
        if (pct >= 40) return '#f59e0b';
        return '#ef4444';
    };

    const attColor = (pct) => {
        if (pct >= 75) return '#22c55e';
        if (pct >= 65) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div className="premium-panel placement-card" style={{ gridColumn: '1 / -1' }}>
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontSize: '1.25rem' }}>🎯</span>
                Placement Eligibility
            </h3>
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
    );
};

export default Placement;
