import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { academicAPI, departmentsAPI, marksAPI } from '../../services/api';
import EligibilityCard from './EligibilityCard';
import './EligibilityCard.css';

const AcademicMonitoring = () => {
    const { user, isStudent, isTeacher, isAdmin } = useAuth();

    // Student State
    const [myRecords, setMyRecords] = useState([]);

    // Teacher/Admin State
    const [departments, setDepartments] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedDept, setSelectedDept] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedDeptId, setSelectedDeptId] = useState('');
    const [selectedSem, setSelectedSem] = useState('');
    // const [triggerRefresh, setTriggerRefresh] = useState(0); // Removed in favor of direct fetch

    // Data Entry Form
    const [rollNumber, setRollNumber] = useState('');
    const [attendanceInput, setAttendanceInput] = useState('');
    const [marksInput, setMarksInput] = useState('');

    const [updateStatus, setUpdateStatus] = useState({ type: '', msg: '' });

    // Add Subject State
    const [isAddingSubject, setIsAddingSubject] = useState(false);
    const [newSubjectName, setNewSubjectName] = useState('');
    const [addingSubjectStatus, setAddingSubjectStatus] = useState('');

    // Report State
    const [riskReport, setRiskReport] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchMyRecords = React.useCallback(async () => {
        try {
            setLoading(true);
            const res = await academicAPI.getStudentStatus();
            if (res.data.success) {
                setMyRecords(res.data.records);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchInitialData = React.useCallback(async () => {
        try {
            if (isTeacher && user.department) {
                setSelectedDept(user.department);
            }

            const res = await departmentsAPI.getAll();
            setDepartments(res.data);

            if (isTeacher) {
                const myDept = res.data.find(d => d.name === user.department);
                if (myDept) setSelectedDeptId(myDept._id);
            }
        } catch (err) {
            console.error(err);
        }
    }, [isTeacher, user.department]);

    const handleDeptChange = (e) => {
        const deptId = e.target.value;
        const dept = departments.find(d => d._id === deptId);
        if (dept) {
            setSelectedDept(dept.name);
            setSelectedDeptId(dept._id);
        } else {
            setSelectedDept('');
            setSelectedDeptId('');
        }
    };

    const fetchSubjects = React.useCallback(async () => {
        try {
            const deptId = isAdmin ? selectedDeptId : (selectedDeptId || departments.find(d => d.name === user.department)?._id);
            if (!deptId) return;

            const res = await academicAPI.getSubjects({ department: deptId, semester: selectedSem });
            if (res.data.success) {
                setSubjects(res.data.subjects);
            }
        } catch (err) {
            console.error('Error fetching subjects:', err);
        }
    }, [isAdmin, selectedDeptId, departments, user.department, selectedSem]);

    const fetchStudents = React.useCallback(async () => {
        try {
            const deptId = isAdmin ? selectedDeptId : (selectedDeptId || departments.find(d => d.name === user.department)?._id);
            if (!deptId) return;

            console.log('Fetching students for:', { deptId, semester: selectedSem });
            const res = await academicAPI.getStudents({ department: deptId, semester: selectedSem });
            if (res.data.success) {
                console.log('Students fetched:', res.data.students.length);
                setStudents(res.data.students);
            }
        } catch (err) {
            console.error('Error fetching students:', err);
        }
    }, [isAdmin, selectedDeptId, departments, user.department, selectedSem]);

    const fetchReport = React.useCallback(async () => {
        try {
            const res = await academicAPI.getReport({
                department: selectedDept || user.department,
                semester: selectedSem
            });
            if (res.data.success) {
                setRiskReport(res.data.records);
            }
        } catch (e) { console.error(e); }
    }, [selectedDept, user.department, selectedSem]);

    // Precise Marks Entry State
    const [assessmentType, setAssessmentType] = useState('CIA1');
    const [maxMarksInput, setMaxMarksInput] = useState('50');

    // Auto-fetch current record for the student to pre-fill attendance
    useEffect(() => {
        const fetchCurrentRecord = async () => {
            if (rollNumber && selectedSubject) {
                try {
                    const deptId = isAdmin ? selectedDeptId : (selectedDeptId || departments.find(d => d.name === user.department)?._id);
                    if (!deptId) return;

                    const res = await academicAPI.getReport({ department: deptId, semester: selectedSem });
                    const record = res.data.records.find(r => r.student_id?.roll_number === rollNumber && r.subject_id?._id === selectedSubject);
                    if (record) {
                        setAttendanceInput(record.attendance_percentage.toString());
                    } else {
                        setAttendanceInput(''); // Clear if no record found
                    }
                } catch (e) { console.error("Error fetching record:", e); }
            } else {
                setAttendanceInput(''); // Clear if rollNumber or selectedSubject is empty
            }
        };
        fetchCurrentRecord();
    }, [rollNumber, selectedSubject, selectedDeptId, selectedSem, isAdmin, departments, user.department]);

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        setUpdateStatus({ type: '', msg: '' });

        if (!selectedSubject || !rollNumber) {
            setUpdateStatus({ type: 'error', msg: 'Please select Subject and enter Roll Number' });
            return;
        }

        try {
            setLoading(true);

            // 1. Update Attendance only if provided (don't touch internal_marks — the marks sync does that)
            if (attendanceInput !== '') {
                await academicAPI.updateRecord({
                    roll_number: rollNumber,
                    subject_id: selectedSubject,
                    attendance_percentage: Number(attendanceInput),
                    internal_marks: 0  // will be corrected by sync immediately after
                });
            }

            // 2. Add/Update the specific assessment mark
            const student = students.find(s => s.roll_number === rollNumber);
            if (student) {
                await marksAPI.add({
                    studentId: student._id,
                    subjectId: selectedSubject,
                    assessmentType: assessmentType,
                    obtainedMarks: Math.round(Number(marksInput)),
                    maxMarks: Number(maxMarksInput)
                });
            }

            setUpdateStatus({ type: 'success', msg: 'Updated successfully!' });
            setMarksInput('');
            fetchReport();
        } catch (err) {
            setUpdateStatus({ type: 'error', msg: err.response?.data?.error || 'Update failed' });
        } finally {
            setLoading(false);
        }
    };

    const handleAddSubject = async () => {
        if (!newSubjectName.trim()) return;

        try {
            setAddingSubjectStatus('saving');
            const deptId = isAdmin ? selectedDeptId : (selectedDeptId || departments.find(d => d.name === user.department)?._id);

            const res = await departmentsAPI.addSubject({
                name: newSubjectName,
                department_id: deptId,
                semester: selectedSem
            });

            if (res.data.success) {
                setAddingSubjectStatus('success');
                setIsAddingSubject(false);
                setNewSubjectName('');
                fetchSubjects();

                if (res.data.id) {
                    setSelectedSubject(res.data.id);
                }
            }
        } catch (err) {
            console.error(err);
            setAddingSubjectStatus('error');
            alert('Failed to add subject');
        } finally {
            setAddingSubjectStatus('');
        }
    };

    const handleDeleteRecord = async (recordId) => {
        if (!window.confirm('Are you sure you want to remove this record?')) return;
        try {
            const res = await academicAPI.deleteRecord(recordId);
            if (res.data.success) {
                fetchReport();
            }
        } catch (err) {
            console.error('Delete record error:', err);
            alert('Failed to remove record');
        }
    };

    // Initial Load
    useEffect(() => {
        if (isStudent) {
            fetchMyRecords();
        } else if (isTeacher || isAdmin) {
            fetchInitialData();
        }
    }, [isStudent, isTeacher, isAdmin, fetchMyRecords, fetchInitialData]);

    // Fetch subjects and students when Dept/Sem changes
    useEffect(() => {
        if ((selectedDept || isTeacher) && selectedSem) {
            fetchSubjects();
            fetchStudents();
            fetchReport();
        }
    }, [selectedDept, selectedSem, selectedDeptId, isTeacher, fetchSubjects, fetchStudents, fetchReport]);

    // --- RENDER HELPERS ---

    if (isStudent) {
        const overallPercentage = myRecords.length > 0
            ? (myRecords.reduce((acc, r) => acc + Number(r.attendance_percentage || 0), 0) / myRecords.length).toFixed(1)
            : 0;

        const getOverallStatus = (pct) => {
            const val = Number(pct);
            if (val >= 75) return { text: 'Attendance Eligible', color: '#28a745', status: 'ELIGIBLE' };
            if (val >= 65) return { text: 'Attendance Warning', color: '#ffc107', status: 'WARNING' };
            return { text: 'Attendance Not Eligible', color: '#dc3545', status: 'NOT_ELIGIBLE' };
        };

        const overallStatus = getOverallStatus(overallPercentage);

        return (
            <div className="academic-container">
                <div style={{ marginBottom: '3rem' }}>
                    <h2>Overall Academic Summary</h2>
                    <div className="overall-stat-card" style={{ '--status-color': overallStatus.color }}>
                        <div className="overall-stat-info">
                            <h3>Overall Attendance</h3>
                            <p className="overall-stat-value" style={{ color: overallStatus.color }}>
                                {overallPercentage}%
                            </p>
                            <span className="overall-status-pill" style={{
                                background: overallStatus.color,
                                color: overallStatus.color === '#ffc107' ? '#000' : '#fff'
                            }}>
                                {overallStatus.text}
                            </span>
                        </div>
                        <div className="overall-note">
                            <strong>Exam Eligibility Note:</strong>
                            <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>
                                Your final eligibility is determined by your
                                <em> overall</em> attendance across all subjects and your
                                <em> individual</em> subject internal marks.
                                A minimum of <strong>65% overall</strong> is required to sit for exams.
                            </p>
                        </div>
                    </div>
                </div>

                <h2>Subject-wise Status</h2>
                <div className="card-grid">
                    {myRecords.length === 0 ? (
                        <p>No academic records found for current semester.</p>
                    ) : (
                        myRecords.map(record => (
                            <EligibilityCard
                                key={record._id}
                                subject={record.subject_id.name}
                                attendance={record.attendance_percentage}
                                marks={record.internal_marks}
                                status={record.eligibility_status}
                                overallAttendance={overallPercentage}
                            />
                        ))
                    )}
                </div>
            </div>
        );
    }

    // Teacher / Admin View
    return (
        <div className="academic-container">
            <h2>Academic Monitoring & Marks Entry</h2>

            {/* Context Selection */}
            <div className="filters-section">
                {isAdmin && (
                    <div className="form-group">
                        <label>Department</label>
                        <select onChange={handleDeptChange} value={selectedDeptId}>
                            <option value="">Select Department</option>
                            {departments.map(d => (
                                <option key={d._id} value={d._id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="form-group">
                    <label>Semester</label>
                    <select value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)}>
                        <option value="">Select Semester</option>
                        {[1, 2, 3, 4, 5, 6].map(s => (
                            <option key={s} value={s}>Semester {s}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Data Entry Section */}
            {(selectedDept || isTeacher) && selectedSem && (
                <div className="data-entry-panel">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
                        <span style={{ fontSize: '1.2rem' }}>✏️</span> Enter / Update Student Marks
                    </h3>
                    {updateStatus.msg && (
                        <div className={`alert alert-${updateStatus.type === 'error' ? 'danger' : 'success'}`}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 1rem', borderRadius: '8px',
                                background: updateStatus.type === 'error' ? '#fef2f2' : '#f0fdf4',
                                color: updateStatus.type === 'error' ? '#991b1b' : '#166534',
                                border: `1px solid ${updateStatus.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
                                marginBottom: '1rem', fontSize: '0.88rem', fontWeight: '600'
                            }}>
                            {updateStatus.type === 'error' ? '⚠️' : '✅'} {updateStatus.msg}
                        </div>
                    )}
                    <form onSubmit={handleUpdateSubmit} className="entry-form">
                        <div className="form-row">
                            <div className="form-group">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                    <label>Subject</label>
                                    {!isAddingSubject && (
                                        <small
                                            style={{ color: '#007bff', cursor: 'pointer', fontSize: '0.8em' }}
                                            onClick={() => setIsAddingSubject(true)}
                                        >
                                            + Add New
                                        </small>
                                    )}
                                </div>

                                {isAddingSubject ? (
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <input
                                            type="text"
                                            placeholder="Subject Name"
                                            value={newSubjectName}
                                            onChange={(e) => setNewSubjectName(e.target.value)}
                                            style={{ flex: 1 }}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddSubject}
                                            className="btn-submit"
                                            style={{ padding: '5px 10px', fontSize: '0.9em' }}
                                            disabled={addingSubjectStatus === 'saving'}
                                        >
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsAddingSubject(false)}
                                            style={{ background: 'none', border: '1px solid #ddd', cursor: 'pointer', borderRadius: '4px' }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ) : (
                                    <select
                                        value={selectedSubject}
                                        onChange={(e) => setSelectedSubject(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Select Subject --</option>
                                        {subjects.map(s => (
                                            <option key={s._id} value={s._id}>{s.name}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="form-group">
                                <label>Student Roll Number</label>
                                <select
                                    value={rollNumber}
                                    onChange={(e) => setRollNumber(e.target.value)}
                                    required
                                >
                                    <option value="">-- Select Student --</option>
                                    {students.map(s => (
                                        <option key={s.roll_number} value={s.roll_number}>
                                            {s.roll_number} - {s.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>


                        {/* ── Marks Section ── */}
                        <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)', padding: '1.25rem', borderRadius: '12px', border: '1px solid #bfdbfe', marginTop: '0.5rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#1e40af', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                📝 Assessment Marks Entry
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Assessment Type</label>
                                    <select value={assessmentType} onChange={(e) => {
                                        setAssessmentType(e.target.value);
                                        const val = e.target.value;
                                        if (val === 'CIA1' || val === 'CIA2') setMaxMarksInput('50');
                                        else if (val === 'Model Exam') setMaxMarksInput('75');
                                        else if (val === 'Assignment') setMaxMarksInput('8');
                                        else if (val === 'Regularity') setMaxMarksInput('5');
                                    }}>
                                        <option value="CIA1">📄  CIA 1  (Max: 50)</option>
                                        <option value="CIA2">📄  CIA 2  (Max: 50)</option>
                                        <option value="Model Exam">📋  Model Exam  (Max: 75)</option>
                                        <option value="Assignment">📎  Assignment  (Max: 8)</option>
                                        <option value="Regularity">🗓️  Regularity  (Max: 5)</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Obtained Marks</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max={maxMarksInput}
                                        value={marksInput}
                                        onChange={(e) => setMarksInput(e.target.value)}
                                        required
                                        placeholder={`0 – ${maxMarksInput}`}
                                    />
                                    <small style={{ color: '#3b82f6', fontWeight: '600', fontSize: '0.78rem' }}>Max marks: {maxMarksInput}</small>
                                </div>
                                <div className="form-group" style={{ maxWidth: '120px' }}>
                                    <label>Full Marks</label>
                                    <input
                                        type="number"
                                        value={maxMarksInput}
                                        disabled
                                        style={{ background: '#f1f5f9', fontWeight: '700', color: '#1e40af', textAlign: 'center' }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Current Attendance (%)</label>
                                <input
                                    type="number"
                                    min="0" max="100"
                                    value={attendanceInput}
                                    onChange={(e) => setAttendanceInput(e.target.value)}
                                    required
                                />
                                <small style={{ color: '#718096' }}>Last known attendance will be pre-filled.</small>
                            </div>
                        </div>

                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? 'Saving...' : 'Update Records & Marks'}
                        </button>
                    </form>
                </div>
            )}

            {/* Report Table */}
            <div className="report-section">
                <div className="section-header">
                    <h3>Class Status Report</h3>
                    <div className="refresh-notice">Auto-refreshes on update</div>
                </div>
                {riskReport.length === 0 ? (
                    <div className="empty-state">No records found for this class yet.</div>
                ) : riskReport.filter(r => !rollNumber || r.student_id?.roll_number === rollNumber).length === 0 ? (
                    <div className="empty-state">No records found for student {rollNumber}.</div>
                ) : (
                    <div className="table-container">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Roll No</th>
                                    <th>Name</th>
                                    <th>Subject</th>
                                    <th>Attendance</th>
                                    <th>Marks</th>
                                    <th style={{ textAlign: 'center' }}>Status</th>
                                    <th style={{ textAlign: 'center' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {riskReport
                                    .filter(r => !rollNumber || r.student_id?.roll_number === rollNumber)
                                    .map(r => (
                                        <tr key={r._id} className={`row-${r.eligibility_status.toLowerCase()}`}>
                                            <td className="font-medium">{r.student_id?.roll_number || 'N/A'}</td>
                                            <td>{r.student_id?.full_name || 'Unknown'}</td>
                                            <td>{r.subject_id?.name}</td>
                                            <td>
                                                <div className="table-attendance">
                                                    <span>{r.attendance_percentage}%</span>
                                                    <div className="mini-track">
                                                        <div className="mini-fill" style={{
                                                            width: `${r.attendance_percentage}%`,
                                                            background: r.attendance_percentage < 65 ? '#f56565' : (r.attendance_percentage < 75 ? '#ecc94b' : '#48bb78')
                                                        }}></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{r.internal_marks}</td>
                                            <td style={{ textAlign: 'center' }}>
                                                <span className={`badge badge-${r.eligibility_status.toLowerCase()}`}>
                                                    {r.eligibility_status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'center' }}>
                                                <button
                                                    onClick={() => handleDeleteRecord(r._id)}
                                                    className="btn-remove"
                                                >
                                                    Remove
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <style jsx>{`
                .academic-container { padding: 2rem; max-width: 1200px; margin: 0 auto; }
                .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
                .refresh-notice { font-size: 0.85rem; color: #718096; font-style: italic; }
                
                .filters-section { 
                    display: flex; 
                    gap: 1.5rem; 
                    margin-bottom: 2rem; 
                    padding: 1.5rem; 
                    background: #ffffff; 
                    border-radius: 12px; 
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                    border: 1px solid #e2e8f0;
                }
                
                .data-entry-panel { 
                    background: white; 
                    padding: 2rem; 
                    border-radius: 16px; 
                    box-shadow: 0 4px 6px rgba(0,0,0,0.05); 
                    margin-bottom: 3rem;
                    border: 1px solid #e2e8f0;
                }
                .data-entry-panel h3 { margin-top: 0; margin-bottom: 1.5rem; color: #2d3748; }

                .entry-form { display: flex; flex-direction: column; gap: 1.5rem; }
                .form-row { display: flex; gap: 1.5rem; flex-wrap: wrap; }
                .form-group { flex: 1; min-width: 250px; display: flex; flex-direction: column; gap: 0.5rem; }
                .form-group label { font-weight: 600; color: #4a5568; font-size: 0.9rem; }
                
                select, input[type="number"], input[type="text"] {
                    padding: 0.75rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    font-size: 1rem;
                    transition: border-color 0.2s;
                }
                select:focus, input:focus { outline: none; border-color: #3182ce; box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1); }

                .btn-submit { 
                    background: #3182ce; 
                    color: white; 
                    border: none; 
                    padding: 0.85rem 1.5rem; 
                    border-radius: 8px; 
                    font-weight: 700; 
                    cursor: pointer; 
                    transition: all 0.2s;
                }
                .btn-submit:hover { background: #2b6cb0; transform: translateY(-1px); }
                .btn-submit:active { transform: scale(0.98); }
                .btn-submit:disabled { opacity: 0.7; cursor: not-allowed; }

                .table-container { 
                    background: white; 
                    border-radius: 12px; 
                    overflow: hidden; 
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                }
                .report-table { width: 100%; border-collapse: collapse; text-align: left; }
                .report-table th { background: #f7fafc; padding: 1rem; font-weight: 700; color: #4a5568; border-bottom: 1px solid #e2e8f0; }
                .report-table td { padding: 1rem; border-bottom: 1px solid #f7fafc; color: #2d3748; }
                
                .font-medium { font-weight: 600; color: #1a202c; }
                
                .table-attendance { display: flex; flex-direction: column; gap: 4px; width: 100px; }
                .mini-track { height: 4px; background: #edf2f7; border-radius: 2px; overflow: hidden; }
                .mini-fill { height: 100%; border-radius: 2px; }

                .btn-remove { 
                    background: #fed7d7; 
                    color: #822727; 
                    border: none; 
                    padding: 6px 12px; 
                    border-radius: 6px; 
                    font-weight: 600; 
                    cursor: pointer; 
                    font-size: 0.85rem;
                    transition: all 0.2s;
                }
                .btn-remove:hover { background: #feb2b2; transform: translateY(-1px); }

                .badge { padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
                .badge-eligible { background: #c6f6d5; color: #22543d; }
                .badge-warning { background: #feebc8; color: #744210; }
                .badge-not_eligible { background: #fed7d7; color: #822727; }
                
                .empty-state { padding: 3rem; text-align: center; color: #a0aec0; background: #f7fafc; border-radius: 12px; }
                .alert { padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; font-weight: 500; }
                .alert-danger { background: #fff5f5; color: #c53030; border: 1px solid #feb2b2; }
                .alert-success { background: #f0fff4; color: #22543d; border: 1px solid #c6f6d5; }
            `}</style>
        </div >
    );
};

export default AcademicMonitoring;
