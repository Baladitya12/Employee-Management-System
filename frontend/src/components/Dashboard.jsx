import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    totalBudget: 0,
    avgSalary: 0,
    shiftCount: 0,
    conflictCount: 0
  });
  const [departments, setDepartments] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch employees
        const empRes = await fetch(`${API_BASE}/employees`);
        const employees = await empRes.json();

        // Fetch departments
        const deptRes = await fetch(`${API_BASE}/departments`);
        const depts = await deptRes.json();

        // Fetch shifts
        const shiftRes = await fetch(`${API_BASE}/shifts`);
        const shiftData = await shiftRes.json();

        // Fetch reviews
        const reviewRes = await fetch(`${API_BASE}/performance-reviews`);
        const reviews = await reviewRes.json();

        // Calculations
        const activeEmps = employees.filter(e => e.status === 'Active');
        const salaries = activeEmps.map(e => e.salary);
        const totalBudget = depts.reduce((sum, d) => sum + d.budget, 0);
        const avgSalary = salaries.length ? salaries.reduce((sum, s) => sum + s, 0) / salaries.length : 0;

        setStats({
          totalEmployees: employees.length,
          activeEmployees: activeEmps.length,
          totalBudget,
          avgSalary,
          shiftCount: shiftData.shifts ? shiftData.shifts.length : 0,
          conflictCount: shiftData.conflicts ? shiftData.conflicts.length : 0
        });

        setDepartments(depts);
        setRecentReviews(reviews.slice(0, 3)); // show top 3
      } catch (err) {
        console.error('Error fetching dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px', fontSize: '1.2rem', color: 'var(--accent-cyan)' }}>Loading telemetry data...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Quick Metrics Cards */}
      <section style={styles.metricsGrid}>
        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Active Personnel</span>
            <div style={{ ...styles.iconContainer, background: 'hsla(180, 100%, 50%, 0.15)', color: 'var(--accent-cyan)' }}>
              👥
            </div>
          </div>
          <div style={styles.metricValue}>{stats.activeEmployees} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {stats.totalEmployees} total</span></div>
          <div style={styles.metricSubText}>Currently active in organization</div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Allocated Capital</span>
            <div style={{ ...styles.iconContainer, background: 'hsla(142, 70%, 50%, 0.15)', color: 'var(--success)' }}>
              💵
            </div>
          </div>
          <div style={styles.metricValue}>${(stats.totalBudget / 1000000).toFixed(2)}M</div>
          <div style={styles.metricSubText}>Cumulative department budgets</div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Mean Compensation</span>
            <div style={{ ...styles.iconContainer, background: 'hsla(263, 90%, 65%, 0.15)', color: 'var(--accent-purple)' }}>
              📈
            </div>
          </div>
          <div style={styles.metricValue}>${(stats.avgSalary / 1000).toFixed(1)}k</div>
          <div style={styles.metricSubText}>Average active annual salary</div>
        </div>

        <div className="glass-card" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricTitle}>Active Shift Schedule</span>
            <div style={{ ...styles.iconContainer, background: stats.conflictCount > 0 ? 'hsla(350, 80%, 60%, 0.15)' : 'hsla(142, 70%, 50%, 0.15)', color: stats.conflictCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              📅
            </div>
          </div>
          <div style={styles.metricValue}>{stats.shiftCount} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>shifts</span></div>
          <div style={{ ...styles.metricSubText, color: stats.conflictCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
            {stats.conflictCount > 0 ? `⚠️ ${stats.conflictCount} scheduling conflicts` : '✓ Schedules fully aligned'}
          </div>
        </div>
      </section>

      {/* Main Grid: Departments list and Recent Reviews */}
      <div style={styles.mainGrid}>
        {/* Departments Panel */}
        <div className="glass-card" style={{ flex: 1.6 }}>
          <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>Department Allotments</h2>
          <div style={styles.deptList}>
            {departments.map(dept => {
              const budgetPercentage = ((dept.budget / stats.totalBudget) * 100).toFixed(1);
              return (
                <div key={dept.id} style={styles.deptItem}>
                  <div style={styles.deptMeta}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{dept.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Manager: {dept.manager_name || 'Unassigned'}</div>
                  </div>
                  <div style={styles.deptProgressWrapper}>
                    <div style={styles.progressContainer}>
                      <div style={{ ...styles.progressBar, width: `${budgetPercentage}%` }}></div>
                    </div>
                    <div style={styles.deptValues}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>${dept.budget.toLocaleString()}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{budgetPercentage}%</span>
                    </div>
                  </div>
                  <div style={styles.deptCount}>
                    <span className="badge badge-active" style={{ fontSize: '0.7rem' }}>{dept.employee_count} Staff</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Performance Review Panel */}
        <div className="glass-card" style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.4rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>Latest Appraisals</h2>
          <div style={styles.reviewList}>
            {recentReviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>No recent appraisals recorded.</p>
            ) : (
              recentReviews.map(review => (
                <div key={review.id} style={styles.reviewItem}>
                  <div style={styles.reviewHeader}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{review.employee_name}</div>
                    <div style={styles.ratingStars}>
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    By {review.reviewer_name} on {review.review_date}
                  </div>
                  <p style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                    "{review.comments}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px'
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '20px'
  },
  metricCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  metricHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  metricTitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  iconContainer: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem'
  },
  metricValue: {
    fontSize: '2rem',
    fontWeight: 800,
    letterSpacing: '-0.5px'
  },
  metricSubText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)'
  },
  mainGrid: {
    display: 'flex',
    gap: '24px',
    flexWrap: 'wrap'
  },
  deptList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '16px'
  },
  deptItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    padding: '12px',
    background: 'hsla(223, 47%, 8%, 0.3)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)'
  },
  deptMeta: {
    flex: 1,
    minWidth: '150px'
  },
  deptProgressWrapper: {
    flex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  progressContainer: {
    width: '100%',
    height: '6px',
    background: 'var(--bg-tertiary)',
    borderRadius: '3px',
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))',
    borderRadius: '3px'
  },
  deptValues: {
    display: 'flex',
    justifyContent: 'space-between',
    color: 'var(--text-secondary)'
  },
  deptCount: {
    display: 'flex',
    alignItems: 'center'
  },
  reviewList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginTop: '16px'
  },
  reviewItem: {
    padding: '12px',
    background: 'hsla(223, 47%, 8%, 0.3)',
    borderRadius: '12px',
    border: '1px solid var(--border-glass)'
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px'
  },
  ratingStars: {
    color: 'var(--warning)',
    fontSize: '0.85rem'
  }
};

export default Dashboard;
