import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

function Directory() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [currentEmpId, setCurrentEmpId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department_id: '',
    manager_id: '',
    role: '',
    hire_date: new Date().toISOString().split('T')[0],
    salary: '',
    status: 'Active'
  });

  const [formError, setFormError] = useState('');

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      let url = `${API_BASE}/employees?`;
      if (search) url += `search=${encodeURIComponent(search)}&`;
      if (selectedDept) url += `department=${selectedDept}&`;

      const res = await fetch(url);
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${API_BASE}/departments`);
      const data = await res.json();
      setDepartments(data);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, selectedDept]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const openCreateModal = () => {
    setModalMode('create');
    setFormData({
      name: '',
      email: '',
      department_id: departments[0]?.id || '',
      manager_id: '',
      role: '',
      hire_date: new Date().toISOString().split('T')[0],
      salary: '',
      status: 'Active'
    });
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setModalMode('edit');
    setCurrentEmpId(emp.id);
    setFormData({
      name: emp.name,
      email: emp.email,
      department_id: emp.department_id || '',
      manager_id: emp.manager_id || '',
      role: emp.role,
      hire_date: emp.hire_date,
      salary: emp.salary,
      status: emp.status
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validations
    if (!formData.name || !formData.email || !formData.role || !formData.salary) {
      setFormError('Please fill out all required fields.');
      return;
    }

    const payload = {
      ...formData,
      salary: parseFloat(formData.salary),
      department_id: formData.department_id ? parseInt(formData.department_id, 10) : null,
      manager_id: formData.manager_id ? parseInt(formData.manager_id, 10) : null
    };

    try {
      let res;
      if (modalMode === 'create') {
        res = await fetch(`${API_BASE}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_BASE}/employees/${currentEmpId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || 'Failed to save employee record');
      }

      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to terminate/remove this employee record?')) return;
    try {
      const res = await fetch(`${API_BASE}/employees/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchEmployees();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to delete employee record');
      }
    } catch (err) {
      console.error('Error deleting employee:', err);
    }
  };

  return (
    <div style={styles.container}>
      {/* Search and Filters bar */}
      <div className="glass-card" style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <svg style={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search by name, role, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <div style={styles.filtersGroup}>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={openCreateModal}>
            <span>+</span> Add Employee
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--accent-cyan)' }}>Filtering records...</div>
        ) : employees.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No employee records found.</div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Department</th>
                <th style={styles.th}>Role / Title</th>
                <th style={styles.th}>Reporting Line</th>
                <th style={styles.th}>Hire Date</th>
                <th style={styles.th}>Salary</th>
                <th style={styles.th}>Status</th>
                <th style={styles.thAction}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map(emp => (
                <tr key={emp.id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={{ fontWeight: 700 }}>{emp.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{emp.email}</div>
                  </td>
                  <td style={styles.td}>{emp.department_name || 'Executive Office'}</td>
                  <td style={styles.td}>
                    <span style={styles.roleLabel}>{emp.role}</span>
                  </td>
                  <td style={styles.td}>{emp.manager_name || <span style={{ color: 'var(--accent-cyan)', fontSize: '0.8rem' }}>Reports to Board</span>}</td>
                  <td style={styles.td}>{emp.hire_date}</td>
                  <td style={styles.td}>${emp.salary.toLocaleString()}</td>
                  <td style={styles.td}>
                    <span className={`badge ${emp.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={styles.tdAction}>
                    <button style={styles.actionBtn} onClick={() => openEditModal(emp)} title="Edit profile">✏️</button>
                    <button style={{ ...styles.actionBtn, color: 'var(--danger)' }} onClick={() => handleDelete(emp.id)} title="Delete record">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit/Create Employee Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="glass-card" style={styles.modalContent}>
            <h2 style={{ marginBottom: '16px' }}>{modalMode === 'create' ? 'Onboard New Employee' : 'Edit Employee Profile'}</h2>
            
            {formError && <div style={styles.errorAlert}>{formError}</div>}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Full Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email Address *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Role / Title *</label>
                  <input type="text" name="role" value={formData.role} onChange={handleInputChange} placeholder="e.g. Frontend Engineer" required />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Annual Salary (USD) *</label>
                  <input type="number" name="salary" value={formData.salary} onChange={handleInputChange} required />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Department</label>
                  <select name="department_id" value={formData.department_id} onChange={handleInputChange}>
                    <option value="">None (Executive / Free Agent)</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Direct Manager</label>
                  <select name="manager_id" value={formData.manager_id} onChange={handleInputChange}>
                    <option value="">No Manager (Root Level)</option>
                    {employees.filter(e => e.id !== currentEmpId).map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Hire Date *</label>
                  <input type="date" name="hire_date" value={formData.hire_date} onChange={handleInputChange} required />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Employment Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="Active">Active</option>
                    <option value="Terminated">Terminated</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div style={styles.modalActions}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  filterBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap'
  },
  searchWrapper: {
    position: 'relative',
    flex: 1,
    minWidth: '280px'
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '18px',
    height: '18px',
    color: 'var(--text-muted)'
  },
  searchInput: {
    paddingLeft: '44px'
  },
  filtersGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  filterSelect: {
    width: '200px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  thRow: {
    borderBottom: '1px solid var(--border-glass)'
  },
  th: {
    padding: '16px 20px',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: 'var(--text-secondary)'
  },
  thAction: {
    padding: '16px 20px',
    fontWeight: 600,
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    textAlign: 'right'
  },
  tr: {
    borderBottom: '1px solid var(--border-glass)',
    transition: 'background-color 0.2s ease'
  },
  td: {
    padding: '16px 20px',
    fontSize: '0.95rem'
  },
  tdAction: {
    padding: '16px 20px',
    textAlign: 'right'
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    marginLeft: '12px',
    transition: 'transform 0.1s ease'
  },
  roleLabel: {
    color: 'var(--accent-cyan)',
    fontWeight: 600
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(5, 10, 25, 0.75)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    width: '100%',
    maxWidth: '680px',
    padding: '32px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formRow: {
    display: 'flex',
    gap: '16px'
  },
  formGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-secondary)'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '20px',
    borderTop: '1px solid var(--border-glass)',
    paddingTop: '20px'
  },
  errorAlert: {
    background: 'hsla(350, 80%, 60%, 0.15)',
    border: '1px solid var(--danger)',
    color: 'hsl(350, 100%, 80%)',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '16px'
  }
};

export default Directory;
