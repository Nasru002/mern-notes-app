import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './components/Auth/Login';
import PrivateRoute from './components/Auth/PrivateRoute';
import DashboardLayout from './components/Dashboard/DashboardLayout';
import StudentLeaveDashboard from './components/Leave/StudentLeaveDashboard';
import AdminLeaveManagement from './components/Leave/AdminLeaveManagement';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <div className="App">
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route
                            path="/dashboard"
                            element={
                                <PrivateRoute>
                                    <DashboardLayout />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/academic-profile"
                            element={
                                <PrivateRoute>
                                    <DashboardLayout />
                                </PrivateRoute>
                            }
                        />
                        <Route
                            path="/academic-profile/:id"
                            element={
                                <PrivateRoute>
                                    <DashboardLayout />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/admin"
                            element={
                                <PrivateRoute requiredRole="admin">
                                    <DashboardLayout />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/leave-dashboard"
                            element={
                                <PrivateRoute requiredRole="student">
                                    <DashboardLayout content={<StudentLeaveDashboard />} />
                                </PrivateRoute>
                            }
                        />

                        <Route
                            path="/leave-management"
                            element={
                                <PrivateRoute requiredRole={['admin', 'teacher']}>
                                    <DashboardLayout content={<AdminLeaveManagement />} />
                                </PrivateRoute>
                            }
                        />

                        <Route path="/" element={<Navigate to="/login" replace />} />
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
