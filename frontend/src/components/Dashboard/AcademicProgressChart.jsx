import React, { useState, useEffect } from 'react';
import { marksAPI } from '../../services/api';
import './StudentAcademicDashboard.css';

const AcademicProgressChart = ({ user, data: propData }) => {
    const [chartData, setChartData] = useState([]);
    const [overallPct, setOverallPct] = useState(null);
    const [loading, setLoading] = useState(!propData);

    useEffect(() => {
        if (propData) {
            if (propData.subjects && propData.subjects.length > 0) {
                setChartData(propData.subjects);
                setOverallPct(propData.overallPercentage ?? null);
            } else {
                setChartData([]);
                setOverallPct(null);
            }
            setLoading(false);
            return;
        }

        const fetchProgressData = async () => {
            try {
                setLoading(true);
                const studentId = user?._id || user?.id || 'current';
                const res = await marksAPI.getSummary(studentId);
                const data = res.data?.data || res.data || {};

                if (data.subjects && data.subjects.length > 0) {
                    setChartData(data.subjects);
                    setOverallPct(data.overallPercentage ?? null);
                } else {
                    setChartData([]);
                }
            } catch (error) {
                console.error('Error fetching mark progress:', error);
                setChartData([]);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchProgressData();
    }, [user, propData]);

    const getBarColorClass = (value) => {
        if (value >= 75) return 'progress-success';
        if (value >= 50) return 'progress-warning';
        return 'progress-danger';
    };

    if (loading) return (
        <div className="card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
            <span>Loading academic data...</span>
        </div>
    );

    return (
        <div className="card academic-progress-card">
            <div className="card-header responsive-card-header">
                <div className="card-header-main">
                    <div className="card-icon-title">
                        <span className="card-emoji">📊</span>
                        <h3 className="card-title-text">Academic Progress</h3>
                    </div>
                </div>
                {overallPct !== null && (
                    <div className="overall-badge-wrapper">
                        <span className="overall-pct-badge">
                            Average: {overallPct}%
                        </span>
                    </div>
                )}
            </div>

            <div className="progress-list-container">
                {chartData.length > 0 ? (
                    <div className="simple-progress-stack">
                        {chartData.map((sub, index) => {
                            const pct = Math.round(sub.percentage || 0);
                            return (
                                <div key={sub._id || `sub-${index}`} className="simple-progress-item">
                                    <div className="progress-info">
                                        <span className="subject-name">{sub.subjectName}</span>
                                        <span className={`percentage-value ${getBarColorClass(pct)}`}>{pct}%</span>
                                    </div>
                                    <div className="progress-track">
                                        <div
                                            className={`progress-fill ${getBarColorClass(pct)}`}
                                            style={{ width: `${pct}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-chart-state">
                        <span className="empty-emoji">📝</span>
                        <p>No marks recorded yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AcademicProgressChart;
