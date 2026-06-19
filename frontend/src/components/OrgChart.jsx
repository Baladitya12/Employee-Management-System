import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api';

// Recursive Tree Node Component
function TreeNode({ node, depth = 0 }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasSubordinates = node.subordinates && node.subordinates.length > 0;

  return (
    <div style={{ ...styles.nodeContainer, marginLeft: depth > 0 ? '40px' : '0px' }}>
      <div style={styles.cardWrapper}>
        {/* Connector lines visualizer */}
        {depth > 0 && <div style={styles.horizontalLine}></div>}
        
        <div 
          className="glass-card" 
          style={{
            ...styles.nodeCard, 
            borderColor: depth === 0 ? 'var(--accent-cyan)' : depth === 1 ? 'var(--accent-purple)' : 'var(--border-glass)'
          }}
        >
          <div style={styles.cardHeader}>
            <div style={styles.avatar}>{node.name[0]}</div>
            <div style={styles.meta}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{node.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>{node.role}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{node.department || 'Executive'}</div>
            </div>
          </div>
          {hasSubordinates && (
            <button 
              style={styles.toggleBtn} 
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Collapse team' : 'Expand team'}
            >
              {isExpanded ? '▼' : '▶'} {node.subordinates.length} reporting
            </button>
          )}
        </div>
      </div>

      {hasSubordinates && isExpanded && (
        <div style={styles.childrenWrapper}>
          {/* Vertical line indicator for hierarchy branch */}
          <div style={styles.verticalLine}></div>
          {node.subordinates.map(subNode => (
            <TreeNode key={subNode.id} node={subNode} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrgChart() {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrgChart = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/org-chart`);
      const data = await res.json();
      setChartData(data);
    } catch (err) {
      console.error('Error fetching org chart:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgChart();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px', color: 'var(--accent-cyan)' }}>Constructing company tree structure...</div>;
  }

  return (
    <div style={styles.container}>
      <div className="glass-card" style={styles.introCard}>
        <h2>Corporate Hierarchy</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          This org chart is compiled using a recursive **Depth-First Search (DFS)** traversal algorithm of employee reporting structures. Expand or collapse departments to view teams.
        </p>
      </div>

      <div style={styles.chartArea}>
        {chartData.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No reporting structure found. Add a CEO or manager first.</p>
        ) : (
          chartData.map(rootNode => (
            <TreeNode key={rootNode.id} node={rootNode} />
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  introCard: {
    marginBottom: '8px'
  },
  chartArea: {
    background: 'hsla(223, 47%, 8%, 0.4)',
    border: '1px solid var(--border-glass)',
    borderRadius: '16px',
    padding: '40px',
    overflowX: 'auto',
    minHeight: '400px'
  },
  nodeContainer: {
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    marginBottom: '16px'
  },
  cardWrapper: {
    display: 'flex',
    alignItems: 'center',
    position: 'relative'
  },
  nodeCard: {
    width: '280px',
    padding: '16px',
    background: 'var(--bg-secondary)',
    borderRadius: '12px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.25)',
    zIndex: 2
  },
  cardHeader: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '1.1rem'
  },
  meta: {
    flex: 1
  },
  toggleBtn: {
    background: 'hsla(223, 47%, 30%, 0.3)',
    border: '1px solid var(--border-glass)',
    color: 'var(--text-secondary)',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    cursor: 'pointer',
    marginTop: '10px',
    width: '100%',
    textAlign: 'left',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.2s ease'
  },
  horizontalLine: {
    position: 'absolute',
    left: '-40px',
    width: '40px',
    height: '2px',
    background: 'var(--border-glass)',
    zIndex: 1
  },
  childrenWrapper: {
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    marginTop: '8px'
  },
  verticalLine: {
    position: 'absolute',
    left: '20px', // matches 1/2 of standard indentation margin (40px)
    top: '-8px',
    bottom: '24px',
    width: '2px',
    background: 'var(--border-glass)',
    zIndex: 1
  }
};

export default OrgChart;
