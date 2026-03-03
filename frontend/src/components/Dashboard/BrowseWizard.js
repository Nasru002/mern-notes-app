import React, { useState, useEffect } from 'react';
import { departmentsAPI, notesAPI } from '../../services/api';
import './DashboardComponents.css';

const BrowseWizard = ({ onBack, onTakeQuiz }) => {
    const [step, setStep] = useState(1);
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState(null);
    const [selectedSem, setSelectedSem] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadDepartments();
    }, []);

    const loadDepartments = async () => {
        try {
            const res = await departmentsAPI.getAll();
            setDepartments(res.data);
        } catch (error) {
            console.error('Error loading departments:', error);
        }
    };

    const handleDeptSelect = (dept) => {
        setSelectedDept(dept);
        setStep(2);
    };

    const handleSemSelect = (sem) => {
        setSelectedSem(sem);
        loadSubjects(selectedDept._id, sem);
        setStep(3);
    };

    const loadSubjects = async (deptId, sem) => {
        setLoading(true);
        try {
            const res = await departmentsAPI.getSubjects({
                department_id: deptId,
                semester: sem // Backend might need to support filtering subjects by semester if implementation allows
                // If backend getSubjects only filters by department, we might need to filter client side or just show all.
                // Assuming backend supports it or we filter client-side if needed.
                // Re-checking previous context: getSubjects takes params.
            });
            setSubjects(res.data);
        } catch (error) {
            console.error('Error loading subjects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubjectSelect = (subject) => {
        setSelectedSubject(subject);
        loadNotes(selectedDept._id, selectedSem, subject.id);
        setStep(4);
    };

    const loadNotes = async (deptId, sem, subjectId) => {
        setLoading(true);
        try {
            const res = await notesAPI.getAll({
                department_id: deptId,
                semester: sem,
                subject_id: subjectId
            });
            setNotes(res.data);
        } catch (error) {
            console.error('Error loading notes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = async (noteId) => {
        try {
            const response = await notesAPI.getPreview(noteId);
            const file = new Blob([response.data], { type: 'application/pdf' });
            const fileURL = URL.createObjectURL(file);
            window.open(fileURL, '_blank');
        } catch (error) {
            console.error('Error previewing file:', error);
            alert('Failed to preview file.');
        }
    };

    const handleDownload = async (noteId, filename) => {
        try {
            const response = await notesAPI.getDownload(noteId);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename || 'download.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error('Error downloading file:', error);
            alert('Failed to download file.');
        }
    };

    const goBack = () => {
        if (step === 1) onBack();
        else setStep(step - 1);
    };

    return (
        <div className="browse-wizard-container">
            {/* Header / Breadcrumbs */}
            <div className="wizard-header">
                {step > 1 && (
                    <button onClick={goBack} className="btn-wizard-back">
                        &larr; Back
                    </button>
                )}

                <div className="wizard-breadcrumbs">
                    {step === 1 && <h2>Select Your Department</h2>}
                    {step === 2 && <h2>Department: <span className="highlight-text">{selectedDept?.name}</span></h2>}
                    {step === 3 && (
                        <div className="breadcrumb-info">
                            <span>{selectedDept?.name}</span>
                            <span className="separator">•</span>
                            <span>Semester {selectedSem}</span>
                        </div>
                    )}
                    {step === 4 && (
                        <div className="breadcrumb-info">
                            <span>{selectedDept?.name}</span>
                            <span className="separator">•</span>
                            <span>Semester {selectedSem}</span>
                            <span className="separator">•</span>
                            <span>{selectedSubject?.name}</span>
                        </div>
                    )}
                </div>

                {step === 1 && (
                    <p className="wizard-subtitle">Choose a department to browse available semesters and notes.</p>
                )}
                {step === 1 && (
                    <button onClick={onBack} className="link-home">Back to Home</button>
                )}
            </div>

            {/* Step 1: Departments */}
            {step === 1 && (
                <div className="wizard-grid">
                    {departments.map(dept => (
                        <div
                            key={dept._id}
                            className="wizard-card department-card"
                            onClick={() => handleDeptSelect(dept)}
                        >
                            <h3 className="dept-name">{dept.name}</h3>
                            <p className="card-action">View semesters and notes</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Step 2: Semesters */}
            {step === 2 && (
                <div className="wizard-content">
                    <p className="step-instruction">Select the semester you want to browse.</p>
                    <div className="wizard-grid semester-grid">
                        {[1, 2, 3, 4, 5, 6].map(sem => (
                            <div
                                key={sem}
                                className="wizard-card semester-card"
                                onClick={() => handleSemSelect(sem)}
                            >
                                <h3>Semester {sem}</h3>
                                <p className="card-action">View subjects for {selectedDept?.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 3: Subjects */}
            {step === 3 && (
                <div className="wizard-content">
                    <p className="step-instruction">Select a subject to view available notes.</p>
                    <div className="wizard-actions-row">
                        <button className="btn-change-selection" onClick={() => setStep(2)}>Change Semester</button>
                        <button className="btn-change-selection" onClick={() => setStep(1)}>Change Department</button>
                    </div>

                    {loading ? (
                        <div className="spinner"></div>
                    ) : subjects.length === 0 ? (
                        <div className="no-data-msg">No subjects found for this semester.</div>
                    ) : (
                        <div className="wizard-grid subject-grid">
                            {subjects.map(subj => (
                                <div
                                    key={subj.id}
                                    className="wizard-card subject-card"
                                    onClick={() => handleSubjectSelect(subj)}
                                >
                                    <h3>{subj.name}</h3>
                                    <p className="card-action">View notes &rarr;</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Step 4: Notes */}
            {step === 4 && (
                <div className="wizard-content">
                    <div className="notes-header-row">
                        <h3>Available Notes ({notes.length})</h3>
                    </div>

                    {loading ? (
                        <div className="spinner"></div>
                    ) : notes.length === 0 ? (
                        <div className="no-data-msg">No notes found for this subject.</div>
                    ) : (
                        <div className="notes-grid">
                            {notes.map(note => (
                                <div key={note.id} className="note-card">
                                    <div className="note-header">
                                        <h4>{note.title}</h4>
                                        {note.audio_filename && <span className="audio-badge">🎵 Audio</span>}
                                    </div>

                                    <p className="note-description">{note.description}</p>

                                    <div className="note-meta">
                                        <span>👤 {note.uploaded_by_name}</span>
                                        <span>⬇️ {note.download_count} downloads</span>
                                    </div>

                                    <div className="note-actions">
                                        <button
                                            onClick={() => handlePreview(note.id, note.original_filename)}
                                            className="btn-preview"
                                        >
                                            👁️ Preview
                                        </button>
                                        <button
                                            onClick={() => handleDownload(note.id, note.original_filename)}
                                            className="btn-download"
                                        >
                                            ⬇️ Download
                                        </button>
                                        <button
                                            onClick={() => onTakeQuiz(note.id)}
                                            className="btn-quiz"
                                        >
                                            📝 Take Quiz
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default BrowseWizard;
