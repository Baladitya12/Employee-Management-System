import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

function Scheduler() {
  const [shifts, setShifts] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [newShift, setNewShift] = useState({
    employee_id: '',
    start_time: '',
    end_time: '',
    role: ''
  });
  
  // Resolution Preview State
  const [resolutionPreview, setResolutionPreview] = useState(null);
  const [showResolveModal, setShowResolveModal] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch shifts & conflicts
      const shiftRes = await fetch(`${API_BASE}/shifts`);
      const { shifts: fetchedShifts, conflicts: fetchedConflicts } = await shiftRes.json();
      setShifts(fetchedShifts || []);
      setConflicts(fetchedConflicts || []);

      // Fetch employees for dropdown select
      const empRes = await fetch(`${API_BASE}/employees`);
      const empData = await empRes.json();
      setEmployees(empData.filter(e => e.status === 'Active'));
    } catch (err) {
      console.error('Error fetching schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewShift({ ...newShift, [name]: value });
  };

  const handleAddShift = async (e) => {
    e.preventDefault();
    if (!newShift.employee_id || !newShift.start_time || !newShift.end_time || !newShift.role) {
      alert('Please fill out all fields.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/shifts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newShift,
          employee_id: parseInt(newShift.employee_id, 10)
        })
      });

      if (res.ok) {
        setNewShift({ employee_id: '', start_time: '', end_time: '', role: '' });
        fetchData();
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to add shift.');
      }
    } catch (err) {
      console.error('Error adding shift:', err);
    }
  };

  const handleDeleteShift = async (id) => {
    if (!window.confirm('Delete this shift assignment?')) return;
    try {
      const res = await fetch(`${API_BASE}/shifts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Error deleting shift:', err);
    }
  };

  // Run the Greedy Conflict Resolver
  const runGreedyResolver = async () => {
    if (shifts.length === 0) return;
    
    try {
      const res = await fetch(`${API_BASE}/shifts/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shifts })
      });

      if (res.ok) {
        const result = await res.json();
        setResolutionPreview(result);
        setShowResolveModal(true);
      }
    } catch (err) {
      console.error('Error resolving shifts:', err);
    }
  };

  // Save the optimized schedule back to database
  const applyOptimizedSchedule = async () => {
    if (!resolutionPreview || !resolutionPreview.optimized) return;
    
    if (!window.confirm('This will wipe conflicting schedules and apply the optimized timetable. Proceed?')) return;

    try {
      // 1. Delete all current shifts
      for (const shift of shifts) {
        await fetch(`${API_BASE}/shifts/${shift.id}`, { method: 'DELETE' });
      }

      // 2. Insert optimized shifts
      for (const shift of resolutionPreview.optimized) {
        await fetch(`${API_BASE}/shifts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employee_id: shift.employee_id,
            start_time: shift.start_time,
            end_time: shift.end_time,
            role: shift.role
          })
        });
      }

      setShowResolveModal(false);
      setResolutionPreview(null);
      fetchData();
    } catch (err) {
      console.error('Error applying schedule:', err);
    }
  };

  const formatDateTime = (isoStr) => {
    const d = new Date(isoStr);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={styles.container}>
      {/* Description header */}
      <div className="glass-card">
        <h2>Shift Scheduling & Conflicts</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Manage employee shift rosters. Overlapping shifts for the same person are automatically highlighted by our detection algorithm. You can trigger the **Greedy Conflict Resolver** to solve scheduling overlaps using an optimal interval-scheduling algorithm.
        </p>
      </div>

      <div style={styles.contentGrid}>
        {/* Roster / Shifts List */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>Roster Timeline</h3>
            {conflicts.length > 0 && (
              <button className="btn btn-primary" onClick={runGreedyResolver}>
                ⚡ Resolve {conflicts.length} Conflict{conflicts.length > 1 ? 's' : ''} (Greedy)
              </button>
            )}
          </div>

          <div className="glass-card" style={{ padding: 0 }}>
            {loading ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--accent-cyan)' }}>Recalculating timeline...</div>
            ) : shifts.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No shifts scheduled. Create one on the right.</div>
            ) : (
              <div style={styles.timelineList}>
                {shifts.map(shift => {
                  const hasConflict = conflicts.some(c => c.shift1.id === shift.id || c.shift2.id === shift.id);
                  return (
                    <div 
                      key={shift.id} 
                      style={{
                        ...styles.shiftCard,
                        borderColor: hasConflict ? 'var(--danger)' : 'var(--border-glass)',
                        boxShadow: hasConflict ? '0 0 15px rgba(235, 87, 87, 0.15)' : 'none'
                      }}
                    >
                      <div style={styles.shiftMeta}>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{shift.employee_name}</div>
                        <span style={styles.shiftRole}>{shift.role}</span>
                      </div>
                      <div style={styles.shiftTimes}>
                        <div>🕒 {formatDateTime(shift.start_time)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>to {formatDateTime(shift.end_time)}</div>
                      </div>
                      <div style={styles.shiftActions}>
                        {hasConflict && <span style={styles.conflictBadge}>⚠️ Overlap</span>}
                        <button style={styles.deleteBtn} onClick={() => handleDeleteShift(shift.id)}>✕</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Create Shift Form */}
        <div className="glass-card" style={{ flex: 1, height: 'fit-content' }}>
          <h3>Assign New Shift</h3>
          <form onSubmit={handleAddShift} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Select Employee</label>
              <select name="employee_id" value={newShift.employee_id} onChange={handleInputChange} required>
                <option value="">Choose active staff...</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Shift Role / Duty</label>
              <input 
                type="text" 
                name="role" 
                value={newShift.role} 
                onChange={handleInputChange} 
                placeholder="e.g. On-Call Support" 
                required 
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Start Time</label>
              <input 
                type="datetime-local" 
                name="start_time" 
                value={newShift.start_time} 
                onChange={handleInputChange} 
                required 
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>End Time</label>
              <input 
                type="datetime-local" 
                name="end_time" 
                value={newShift.end_time} 
                onChange={handleInputChange} 
                required 
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Assign Shift
            </button>
          </form>
        </div>
      </div>

      {/* Greedy Resolution Preview Modal */}
      {showResolveModal && resolutionPreview && (
        <div style={styles.modalOverlay}>
          <div className="glass-card" style={styles.modalContent}>
            <h2>⚡ Greedy Shift Optimizer Preview</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              The greedy algorithm sorted all shifts by their finish times and selected the maximum non-overlapping set.
            </p>

            <div style={styles.statsSummary}>
              <div style={styles.statBox}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{shifts.length}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Initial Shifts</div>
              </div>
              <div style={styles.statBox}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)' }}>{resolutionPreview.optimized.length}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Kept (Non-Overlap)</div>
              </div>
              <div style={styles.statBox}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--danger)' }}>{resolutionPreview.discardedCount}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Filtered / Cancelled</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '12px' }}>Optimized Timetable Preview</h3>
            <div style={styles.previewList}>
              {resolutionPreview.optimized.map((shift, idx) => (
                <div key={idx} style={styles.previewCard}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{shift.employee_name}</div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{shift.role}</span>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <div>{formatDateTime(shift.start_time)}</div>
                    <div>to {formatDateTime(shift.end_time)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.modalActions}>
              <button className="btn btn-secondary" onClick={() => setShowResolveModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={applyOptimizedSchedule}>Apply Timetable</button>
            </div>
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
  contentGrid: {
    display: 'flex',
    gap: '24px',
    flexWrap: 'wrap'
  },
  timelineList: {
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    gap: '12px'
  },
  shiftCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-glass)',
    borderRadius: '12px',
    transition: 'all 0.2s ease'
  },
  shiftMeta: {
    flex: 1
  },
  shiftRole: {
    fontSize: '0.8rem',
    color: 'var(--accent-cyan)',
    fontWeight: 600
  },
  shiftTimes: {
    flex: 1.5,
    fontSize: '0.9rem',
    color: 'var(--text-secondary)'
  },
  shiftActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  conflictBadge: {
    background: 'hsla(350, 80%, 60%, 0.15)',
    color: 'var(--danger)',
    border: '1px solid hsla(350, 80%, 60%, 0.3)',
    borderRadius: '4px',
    padding: '2px 8px',
    fontSize: '0.75rem',
    fontWeight: 700
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'color 0.2s ease'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '16px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-secondary)'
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
    maxWidth: '520px',
    padding: '32px'
  },
  statsSummary: {
    display: 'flex',
    justifyContent: 'space-around',
    margin: '20px 0',
    padding: '16px',
    background: 'hsla(223, 47%, 8%, 0.4)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)'
  },
  statBox: {
    textAlign: 'center'
  },
  previewList: {
    maxHeight: '240px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    paddingRight: '6px',
    marginBottom: '20px'
  },
  previewCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 14px',
    background: 'hsla(223, 47%, 8%, 0.3)',
    border: '1px solid var(--border-glass)',
    borderRadius: '8px'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    borderTop: '1px solid var(--border-glass)',
    paddingTop: '20px'
  }
};

export default Scheduler;
