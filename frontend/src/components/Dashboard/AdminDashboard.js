import React, { useState, useEffect } from 'react';
import { adminAPI, notesAPI, departmentsAPI } from '../../services/api';
import AcademicMonitoring from './AcademicMonitoring';
import './DashboardComponents.css';

const AdminDashboard = ({ currentAdminTab }) => {
    const [stats, setStats] = useState({
        users: 0,
        notes: 0,
        departments: 0,
        subjects: 0,
        students: 0,
        teachers: 0,
        blockedUsers: 0
    });
    const [users, setUsers] = useState([]);
    const [notes, setNotes] = useState([]);
    const [departments, setDepartments] = useState([]); // For dropdown
    const [activeTab, setActiveTab] = useState('overview');
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState(null);

    // Sync activeTab with prop if provided
    useEffect(() => {
        if (currentAdminTab) {
            // Mapping sidebar IDs to internal admin tab names if they differ
            const tabMapping = {
                'admin-overview': 'overview',
                'user-management': 'users',
                'content-management': 'content',
                'manage-academic': 'academic'
            };
            setActiveTab(tabMapping[currentAdminTab] || currentAdminTab);
        }
    }, [currentAdminTab]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editUserId, setEditUserId] = useState(null);
    const [newUser, setNewUser] = useState({
        username: '',
        email: '',
        password: '',
        full_name: '',
        phone: '',
        role: 'student',
        department: '',
        semester: '',
        roll_number: '',
        admission_year: new Date().getFullYear(),
        attendance_percentage: 0
    });

    useEffect(() => {
        loadAdminData();
    }, []);

    const loadAdminData = async () => {
        try {
            setLoading(true);
            const [statsRes, usersRes, notesRes, deptsRes] = await Promise.all([
                adminAPI.getStats(),
                adminAPI.getAllUsers(),
                notesAPI.getAll(),
                departmentsAPI.getAll()
            ]);

            setStats(statsRes.data);
            setUsers(usersRes.data);
            setNotes(notesRes.data);
            setDepartments(deptsRes.data);
        } catch (err) {
            console.error('Error loading admin data:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setNewUser({ ...newUser, [e.target.name]: e.target.value });
    };

    const handleEditUser = (user) => {
        setNewUser({
            username: user.username,
            email: user.email,
            password: '', // Leave empty to keep unchanged, or handle password reset separately if needed (for now we simply don't update password in edit mode)
            full_name: user.full_name || '',
            role: user.role,
            department: user.department || '',
            semester: user.semester || '',
            phone: user.phone || '',
            roll_number: user.roll_number || '',
            admission_year: user.admission_year || new Date().getFullYear(),
            attendance_percentage: user.attendance_percentage || 0
        });
        setEditUserId(user._id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await adminAPI.updateUser(editUserId, newUser);
                alert('User updated successfully');
            } else {
                await adminAPI.createUser(newUser);
                alert('User created successfully');
            }
            // Refresh data from server to ensure consistency
            loadAdminData();

            setShowModal(false);
            setIsEditing(false);
            setEditUserId(null);
            setNewUser({
                username: '',
                email: '',
                password: '',
                full_name: '',
                role: 'student',
                department: '',
                semester: '',
                phone: '',
                roll_number: '',
                admission_year: new Date().getFullYear(),
                attendance_percentage: 0
            });
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || 'Operation failed');
        }
    };

    const handleModalClose = () => {
        setShowModal(false);
        setIsEditing(false);
        setEditUserId(null);
        setNewUser({
            username: '',
            email: '',
            password: '',
            full_name: '',
            role: 'student',
            department: '',
            semester: '',
            phone: '',
            roll_number: '',
            admission_year: new Date().getFullYear(),
            attendance_percentage: 0
        });
    };

    const handleToggleBlock = async (userId, currentStatus) => {
        const action = currentStatus ? 'unblock' : 'block';
        if (!window.confirm(`Are you sure you want to ${action} this user ? `)) {
            return;
        }

        try {
            const res = await adminAPI.toggleUserBlock(userId);
            if (res.data.success) {
                // Update local state for immediate feedback
                setUsers(users.map(u =>
                    u._id === userId ? { ...u, is_blocked: res.data.is_blocked } : u
                ));
                // Update stats
                setStats(prev => ({
                    ...prev,
                    blockedUsers: res.data.is_blocked ? prev.blockedUsers + 1 : prev.blockedUsers - 1
                }));
            }
        } catch (err) {
            console.error('Block user error:', err);
            alert('Failed to update user status');
        }
    };

    const handleDeleteUser = async (userId, username) => {
        if (!window.confirm(`Are you sure you want to delete user "${username}" ? This cannot be undone.`)) {
            return;
        }

        try {
            await adminAPI.deleteUser(userId);
            // Refresh data
            setUsers(users.filter(u => u._id !== userId));
            // Update stats locally or refresh all
            setStats(prev => ({ ...prev, users: prev.users - 1 }));
        } catch (err) {
            console.error('Delete user error:', err);
            alert('Failed to delete user: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleDeleteNote = async (noteId, title) => {
        if (!window.confirm(`Are you sure you want to permanently delete note "${title}" ? `)) {
            return;
        }

        try {
            await adminAPI.deleteNote(noteId);
            setNotes(notes.filter(n => n.id !== noteId));
            setStats(prev => ({ ...prev, notes: prev.notes - 1 }));
        } catch (err) {
            console.error('Delete note error:', err);
            alert('Failed to delete note');
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

    return (
        <div className="admin-dashboard">
            <h2 className="welcome-title">Admin Dashboard</h2>
            <p className="welcome-subtitle">System Overview and Management</p>

            {error && <div className="alert alert-error">{error}</div>}

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon users-icon">👥</div>
                    <div className="stat-info">
                        <h3>{stats.users}</h3>
                        <p>Total Users</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon notes-icon">📚</div>
                    <div className="stat-info">
                        <h3>{stats.notes}</h3>
                        <p>Total Notes</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon depts-icon">🏛️</div>
                    <div className="stat-info">
                        <h3>{stats.departments}</h3>
                        <p>Departments</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blocked-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>🚫</div>
                    <div className="stat-info">
                        <h3>{stats.blockedUsers || 0}</h3>
                        <p>Blocked Users</p>
                    </div>
                </div>
            </div>

            {/* Tabs - Hidden when controlled by external sidebar to avoid duplicate UI */}
            {!currentAdminTab && (
                <div className="admin-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        User Management
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
                        onClick={() => setActiveTab('content')}
                    >
                        Content Management
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'academic' ? 'active' : ''}`}
                        onClick={() => setActiveTab('academic')}
                    >
                        Academic Status
                    </button>
                </div>
            )}

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'users' && (
                    <div className="user-management-section">
                        <div className="user-management-header">
                            <h3 className="section-title">Users List</h3>
                            <button className="btn-add-user" onClick={() => {
                                setIsEditing(false);
                                setShowModal(true);
                            }}>
                                <span>+</span> Add New User
                            </button>
                        </div>

                        <div className="data-table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Reg Number</th>
                                        <th>Role</th>
                                        <th>Department</th>
                                        <th>Status</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user._id} className={user.is_blocked ? 'row-blocked' : ''}>
                                            <td>
                                                {user.roll_number}
                                                {user.full_name && <div className="sub-text">{user.full_name}</div>}
                                            </td>
                                            <td>
                                                <span className={`role - badge ${user.role} `}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>{user.department || '-'}</td>
                                            <td>
                                                {user.is_blocked ? (
                                                    <span className="status-badge blocked">Blocked</span>
                                                ) : (
                                                    <span className="status-badge active">Active</span>
                                                )}
                                            </td>
                                            <td>{new Date(user.created_at).toLocaleDateString()}</td>
                                            <td>
                                                {user.role !== 'admin' && (
                                                    <div className="action-buttons">
                                                        <button
                                                            className="btn-icon btn-edit"
                                                            onClick={() => handleEditUser(user)}
                                                            title="Edit User"
                                                        >
                                                            ✏️
                                                        </button>
                                                        <button
                                                            className={`btn - action ${user.is_blocked ? 'btn-unblock' : 'btn-block'} `}
                                                            onClick={() => handleToggleBlock(user._id, user.is_blocked)}
                                                            title={user.is_blocked ? "Unblock User" : "Block User"}
                                                        >
                                                            {user.is_blocked ? '🔓' : '🚫'}
                                                        </button>
                                                        <button
                                                            className="btn-delete-action"
                                                            onClick={() => handleDeleteUser(user._id, user.username)}
                                                            title="Delete User"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'content' && (
                    <div className="data-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Uploaded By</th>
                                    <th>Subject</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {notes.map(note => (
                                    <tr key={note.id}>
                                        <td>{note.title}</td>
                                        <td>{note.uploaded_by_name}</td>
                                        <td>{note.subject_name}</td>
                                        <td>{new Date(note.upload_date).toLocaleDateString()}</td>
                                        <td>
                                            <button
                                                className="btn-delete-action"
                                                onClick={() => handleDeleteNote(note.id, note.title)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {activeTab === 'academic' && (
                <div className="academic-section">
                    <AcademicMonitoring />
                </div>
            )}

            {/* Add/Edit User Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>{isEditing ? 'Edit User' : 'Add New User'}</h3>
                            <button className="btn-close" onClick={handleModalClose}>&times;</button>
                        </div>
                        <form onSubmit={handleCreateUser} className="modal-form">
                            <div className="form-group">
                                <label>Register Number</label>
                                <input
                                    type="text"
                                    name="roll_number"
                                    value={newUser.roll_number}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="e.g. CS2024001"
                                />
                            </div>
                            <div className="form-group">
                                <label>Username (Optional)</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={newUser.username}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email (Optional)</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={newUser.email}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Password {isEditing && '(Leave blank to keep current)'}</label>
                                <input
                                    type="password"
                                    name="password"
                                    value={newUser.password}
                                    onChange={handleInputChange}
                                    required={!isEditing}
                                    minLength="6"
                                />
                            </div>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={newUser.full_name}
                                    onChange={handleInputChange}
                                    placeholder="John Doe"
                                />
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={newUser.phone}
                                    onChange={handleInputChange}
                                    placeholder="+91 9876543210"
                                />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select name="role" value={newUser.role} onChange={handleInputChange}>
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            {(newUser.role === 'student' || newUser.role === 'teacher') && (
                                <div className="form-group">
                                    <label>Department</label>
                                    <select
                                        name="department"
                                        value={newUser.department}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(dept => (
                                            <option key={dept._id} value={dept.name}>{dept.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {newUser.role === 'student' && (
                                <>
                                    <div className="form-group">
                                        <label>Semester</label>
                                        <select
                                            name="semester"
                                            value={newUser.semester}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">Select Semester</option>
                                            {[1, 2, 3, 4, 5, 6].map(sem => (
                                                <option key={sem} value={sem}>Semester {sem}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-row" style={{ display: 'flex', gap: '1rem' }}>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <label>Admission Year</label>
                                            <input
                                                type="number"
                                                name="admission_year"
                                                value={newUser.admission_year}
                                                onChange={handleInputChange}
                                                min="2000"
                                                max="2100"
                                            />
                                        </div>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <label>Attendance (%)</label>
                                            <input
                                                type="number"
                                                name="attendance_percentage"
                                                value={newUser.attendance_percentage}
                                                onChange={handleInputChange}
                                                min="0"
                                                max="100"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            <button type="submit" className="modal-btn-submit">
                                {isEditing ? 'Update User' : 'Create User'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
