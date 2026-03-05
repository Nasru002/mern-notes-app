import React, { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';
import { marksAPI } from '../../services/api';
import './StudentAcademicDashboard.css';

const AcademicProgressChart = ({ user, data: propData }) => {
    const [chartData, setChartData] = useState([]);
    const [overallPct, setOverallPct] = useState(null);
    const [loading, setLoading] = useState(!propData); // Initial loading state depends on propData

    useEffect(() => {
        // If data is passed as prop, use it directly
        if (propData) {
            if (propData.subjects && propData.subjects.length > 0) {
                const mapped = propData.subjects.map(s => ({
                    name: s.subjectName?.length > 12
                        ? s.subjectName.substring(0, 12) + '...'
                        : (s.subjectName || 'Subject'),
                    marks: s.percentage || 0
                }));
                setChartData(mapped);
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
                // The API returns { subjects: [...{ subjectName, percentage, grandTotal, ... }], overallPercentage }
                const studentId = user?._id || user?.id || 'current';
                const res = await marksAPI.getSummary(studentId);
                const data = res.data?.data || res.data || {};

                if (data.subjects && data.subjects.length > 0) {
                    // Map each subject's percentage for the chart
                    const mapped = data.subjects.map(s => ({
                        name: s.subjectName?.length > 12
                            ? s.subjectName.substring(0, 12) + '...'
                            : (s.subjectName || 'Subject'),
                        marks: s.percentage || 0
                    }));
                    setChartData(mapped);
                    setOverallPct(data.overallPercentage ?? null);
                } else {
                    // No marks entered yet — show empty state instead of fake data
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
    }, [user]);

    const getBarColor = (value) => {
        if (value >= 75) return '#10B981';
        if (value >= 50) return '#F59E0B';
        return '#EF4444';
    };

    if (loading) return (
        <div className="card" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B' }}>
            <span>Loading academic data...</span>
        </div>
    );

    return (
        <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div className="card-header" style={{ marginBottom: '1.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ color: '#0F766E', fontSize: '1.25rem' }}>📊</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Academic Progress</h3>
                </div>
                {overallPct !== null && (
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, background: '#DCFCE7', color: '#166534', padding: '0.2rem 0.7rem', borderRadius: '20px' }}>
                        Overall: {overallPct}%
                    </span>
                )}
            </div>

            <div style={{ flex: 1, minHeight: '220px', width: '100%' }}>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 5, right: 10, bottom: 25, left: -10 }}>
                            <CartesianGrid stroke="#f0f0f0" vertical={false} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#64748B', fontSize: 11 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#64748B', fontSize: 11 }}
                                domain={[0, 100]}
                                tickFormatter={(v) => `${v}%`}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                formatter={(value) => [`${value}%`, 'Score']}
                            />
                            <Bar dataKey="marks" radius={[6, 6, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getBarColor(entry.marks)} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem', color: '#94A3B8' }}>
                        <span style={{ fontSize: '2.5rem' }}>📝</span>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>No marks recorded yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AcademicProgressChart;
