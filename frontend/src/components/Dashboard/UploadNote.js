import React, { useState, useEffect } from 'react';
import { departmentsAPI, notesAPI } from '../../services/api';
import './DashboardComponents.css';

const UploadNote = ({ onUploadSuccess }) => {
    const [departments, setDepartments] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [uploading, setUploading] = useState(false);

    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState('');

    // Add Subject Modal State
    const [showModal, setShowModal] = useState(false);
    const [newSubject, setNewSubject] = useState({
        name: '',
        department_id: '',
        semester: ''
    });
    const [addingSubject, setAddingSubject] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        department_id: '',
        subject_id: '',
        semester: '',
        audio_duration: ''
    });

    const [files, setFiles] = useState({
        pdf: null,
        audio: null
    });

    useEffect(() => {
        loadDepartments();
    }, []);

    const loadDepartments = async () => {
        try {
            const res = await departmentsAPI.getAll();
            setDepartments(res.data);
        } catch (err) {
            console.error('Failed to load departments', err);
            setError('Failed to load departments');
        }
    };

    const handleDepartmentChange = async (e) => {
        const deptId = e.target.value;
        setFormData({ ...formData, department_id: deptId, subject_id: '' });
        setSubjects([]);

        if (deptId) {
            loadSubjects(deptId);
        }
    };

    const loadSubjects = async (deptId) => {
        try {
            const res = await departmentsAPI.getSubjects({ department_id: deptId });
            setSubjects(res.data);
        } catch (err) {
            console.error('Failed to load subjects', err);
        }
    };

    // Open Modal and pre-fill if data exists in main form
    const openAddSubjectModal = () => {
        setNewSubject({
            name: '',
            department_id: formData.department_id || '',
            semester: formData.semester || ''
        });
        setShowModal(true);
    };

    const handleAddSubject = async (e) => {
        e.preventDefault();

        if (!newSubject.name || !newSubject.department_id || !newSubject.semester) {
            return; // HTML5 validation will handle showing error
        }

        setAddingSubject(true);
        try {
            const res = await departmentsAPI.addSubject(newSubject);

            if (res.data.success) {
                // If the added subject belongs to the currently selected department/sem in the main form, update the list
                if (formData.department_id === newSubject.department_id) {
                    await loadSubjects(newSubject.department_id);
                }

                // If the added subject matches the current form selection context, select it
                if (formData.department_id === newSubject.department_id) {
                    setFormData(prev => ({ ...prev, subject_id: res.data.id }));
                }

                setNewSubject({ name: '', department_id: '', semester: '' });
                setShowModal(false);
                setSuccessMsg('Subject added successfully!');
                setTimeout(() => setSuccessMsg(''), 3000);
            }
        } catch (err) {
            console.error('Add subject error:', err);
            alert('Failed to add subject. It may already exist.');
        } finally {
            setAddingSubject(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        if (files && files[0]) {
            setFiles(prev => ({ ...prev, [name]: files[0] }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg('');
        setUploading(true);

        // Validation
        if (!files.pdf) {
            setError('Please upload a PDF file');
            setUploading(false);
            return;
        }

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('department_id', formData.department_id);
            data.append('subject_id', formData.subject_id);
            data.append('semester', formData.semester);
            data.append('file', files.pdf);

            if (files.audio) {
                data.append('audio', files.audio);
                if (formData.audio_duration) {
                    data.append('audio_duration', formData.audio_duration);
                }
            }

            await notesAPI.upload(data);

            setSuccessMsg('Note uploaded successfully!');
            // Reset form
            setFormData({
                title: '',
                description: '',
                department_id: '',
                subject_id: '',
                semester: '',
                audio_duration: ''
            });
            setFiles({ pdf: null, audio: null });

            // Notify parent
            if (onUploadSuccess) {
                onUploadSuccess();
            }
            setTimeout(() => setSuccessMsg(''), 3000);

        } catch (err) {
            console.error('Upload error:', err);
            setError(err.response?.data?.error || 'Failed to upload note');
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            {/* Main Upload Form */}
            <div className="dashboard-card upload-card">
                <div className="card-header">
                    <h3>📤 Upload New Note</h3>
                    <p className="subtitle">Share study materials with students</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {successMsg && <div className="alert alert-success">{successMsg}</div>}

                <form onSubmit={handleSubmit} className="upload-form">
                    <div className="form-group">
                        <label>Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            placeholder="e.g., Data Structures Unit 1"
                        />
                    </div>

                    <div className="form-group">
                        <label>Description (optional)</label>
                        <textarea
                            name="description"
                            rows="3"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Brief description of the note contents..."
                        ></textarea>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Department *</label>
                            <select
                                name="department_id"
                                value={formData.department_id}
                                onChange={handleDepartmentChange}
                                required
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept._id} value={dept._id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Semester *</label>
                            <select
                                name="semester"
                                value={formData.semester}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select Semester</option>
                                {[1, 2, 3, 4, 5, 6].map(sem => (
                                    <option key={sem} value={sem}>Semester {sem}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Subject *</label>
                        <select
                            name="subject_id"
                            value={formData.subject_id}
                            onChange={handleInputChange}
                            required
                            disabled={!formData.department_id}
                        >
                            <option value="">Select Subject</option>
                            {subjects.map(subj => (
                                <option key={subj.id} value={subj.id}>{subj.name}</option>
                            ))}
                        </select>

                        <div className="add-subject-section">
                            <span
                                className="add-subject-link"
                                onClick={openAddSubjectModal}
                            >
                                Can't find subject? <strong>Add new</strong>
                            </span>
                        </div>
                    </div>

                    <div className="file-upload-section">
                        <div className="form-group file-group">
                            <label className="file-label">
                                <span className="icon">📄</span> PDF Document *
                            </label>
                            <input
                                type="file"
                                name="pdf"
                                accept=".pdf"
                                onChange={handleFileChange}
                                required
                                className="file-input"
                            />
                        </div>

                        <div className="form-group file-group">
                            <label className="file-label">
                                <span className="icon">🎵</span> Audio Explanation (Optional)
                            </label>
                            <input
                                type="file"
                                name="audio"
                                accept="audio/*"
                                onChange={handleFileChange}
                                className="file-input"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className={`btn-submit-upload ${uploading ? 'loading' : ''}`}
                        disabled={uploading}
                    >
                        {uploading ? 'Uploading...' : 'Upload Notes 🚀'}
                    </button>
                </form>
            </div>

            {/* Add Subject Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add New Subject</h3>
                            <button className="modal-close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>

                        <form onSubmit={handleAddSubject} className="modal-form">
                            <div className="form-group">
                                <label>Subject Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter Subject Name"
                                    value={newSubject.name}
                                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                    required
                                    autoFocus
                                />
                            </div>

                            <div className="form-group">
                                <label>Department</label>
                                <select
                                    value={newSubject.department_id}
                                    onChange={(e) => setNewSubject({ ...newSubject, department_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Semester</label>
                                <select
                                    value={newSubject.semester}
                                    onChange={(e) => setNewSubject({ ...newSubject, semester: e.target.value })}
                                    required
                                >
                                    <option value="">Select Semester</option>
                                    {[1, 2, 3, 4, 5, 6].map(sem => (
                                        <option key={sem} value={sem}>Semester {sem}</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="modal-btn-submit"
                                disabled={addingSubject}
                            >
                                {addingSubject ? 'Adding Subject...' : 'Add Subject'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default UploadNote;
