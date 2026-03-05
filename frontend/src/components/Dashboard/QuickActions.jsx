import React from 'react';
import './StudentAcademicDashboard.css';

const QuickActions = ({ setActiveTab }) => {

    const actions = [
        { id: 'browse', icon: '🔍', label: 'Browse Notes', color: '#0ea5e9', bg: '#e0f2fe' },
        { id: 'attendance', icon: '📝', label: 'View Attendance', color: '#10b981', bg: '#dcfce7' },
        { id: 'internal', icon: '📊', label: 'Check Internals', color: '#f59e0b', bg: '#fef3c7' },
        { id: 'report', icon: '⬇️', label: 'Academic Report', color: '#8b5cf6', bg: '#ede9fe' },
    ];

    return (
        <div className="premium-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 className="panel-title" style={{ marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ color: '#0F766E', fontSize: '1.25rem' }}>⚡</span>
                Quick Actions
            </h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                gap: '1rem',
                flex: 1
            }}>
                {actions.map(action => (
                    <button
                        key={action.id}
                        onClick={() => typeof setActiveTab === 'function' && setActiveTab(action.id)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.75rem',
                            padding: '1.25rem 1rem',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            background: '#ffffff',
                            cursor: 'pointer',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.borderColor = action.color;
                            e.currentTarget.style.boxShadow = '0 6px 12px -2px rgba(0,0,0,0.08), 0 3px 6px -3px rgba(0,0,0,0.06)';
                            e.currentTarget.style.background = action.bg + '33'; // Add 20% opacity background on hover
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.borderColor = '#e2e8f0';
                            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                            e.currentTarget.style.background = '#ffffff';
                        }}
                    >
                        <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            background: action.bg,
                            color: action.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.25rem'
                        }}>
                            {action.icon}
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#475569', textAlign: 'center' }}>
                            {action.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default QuickActions;
