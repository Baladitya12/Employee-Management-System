import express from 'express';
import cors from 'cors';
import { query, run, get } from './db.js';
import { buildOrgChart, getReportingChain } from './orgChart.js';
import { findShiftConflicts, resolveIntervalConflictsGreedily } from './scheduler.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- EMPLOYEES ENDPOINTS ---

// Get all employees with optional search and filters
app.get('/api/employees', async (req, res) => {
  try {
    const { search, department, role } = req.query;
    let sql = `
      SELECT e.*, d.name as department_name, m.name as manager_name 
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN employees m ON e.manager_id = m.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (e.name LIKE ? OR e.email LIKE ? OR e.role LIKE ?)`;
      const searchWildcard = `%${search}%`;
      params.push(searchWildcard, searchWildcard, searchWildcard);
    }

    if (department) {
      sql += ` AND e.department_id = ?`;
      params.push(department);
    }

    if (role) {
      sql += ` AND e.role = ?`;
      params.push(role);
    }

    sql += ` ORDER BY e.id DESC`;

    const employees = await query(sql, params);
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single employee with reporting chain
app.get('/api/employees/:id', async (req, res) => {
  try {
    const employee = await get(`
      SELECT e.*, d.name as department_name, m.name as manager_name 
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN employees m ON e.manager_id = m.id
      WHERE e.id = ?
    `, [req.params.id]);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const reportingChain = await getReportingChain(req.params.id);
    res.json({ ...employee, reportingChain });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create employee
app.post('/api/employees', async (req, res) => {
  const { name, email, department_id, manager_id, role, hire_date, salary, status } = req.body;
  if (!name || !email || !role || !hire_date || !salary) {
    return res.status(400).json({ error: 'Required fields missing: name, email, role, hire_date, salary' });
  }
  try {
    const result = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, department_id || null, manager_id || null, role, hire_date, salary, status || 'Active']
    );
    res.status(201).json({ id: result.id, message: 'Employee created successfully' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ error: 'Email address already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Update employee
app.put('/api/employees/:id', async (req, res) => {
  const { name, email, department_id, manager_id, role, hire_date, salary, status } = req.body;
  try {
    const current = await get(`SELECT id FROM employees WHERE id = ?`, [req.params.id]);
    if (!current) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    await run(
      `UPDATE employees 
       SET name = ?, email = ?, department_id = ?, manager_id = ?, role = ?, hire_date = ?, salary = ?, status = ?
       WHERE id = ?`,
      [name, email, department_id || null, manager_id || null, role, hire_date, salary, status, req.params.id]
    );
    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete employee
app.delete('/api/employees/:id', async (req, res) => {
  try {
    const result = await run(`DELETE FROM employees WHERE id = ?`, [req.params.id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- DEPARTMENTS ENDPOINTS ---

// Get all departments with manager name and employee counts
app.get('/api/departments', async (req, res) => {
  try {
    const depts = await query(`
      SELECT d.*, e.name as manager_name, COUNT(emp.id) as employee_count
      FROM departments d
      LEFT JOIN employees e ON d.manager_id = e.id
      LEFT JOIN employees emp ON emp.department_id = d.id
      GROUP BY d.id
    `);
    res.json(depts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create department
app.post('/api/departments', async (req, res) => {
  const { name, manager_id, budget } = req.body;
  if (!name || budget === undefined) {
    return res.status(400).json({ error: 'Name and budget are required' });
  }
  try {
    const result = await run(
      `INSERT INTO departments (name, manager_id, budget) VALUES (?, ?, ?)`,
      [name, manager_id || null, budget]
    );
    res.status(201).json({ id: result.id, message: 'Department created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- ORG CHART ENDPOINT ---

// Get hierarchical Org Chart
app.get('/api/org-chart', async (req, res) => {
  try {
    const chart = await buildOrgChart();
    res.json(chart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- SHIFTS/SCHEDULING ENDPOINTS ---

// Get all shifts and highlight active conflicts
app.get('/api/shifts', async (req, res) => {
  try {
    const shifts = await query(`
      SELECT s.*, e.name as employee_name
      FROM shifts s
      JOIN employees e ON s.employee_id = e.id
      ORDER BY s.start_time ASC
    `);

    // Run overlap detector algorithm
    const conflicts = findShiftConflicts(shifts);
    res.json({ shifts, conflicts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a shift
app.post('/api/shifts', async (req, res) => {
  const { employee_id, start_time, end_time, role } = req.body;
  if (!employee_id || !start_time || !end_time || !role) {
    return res.status(400).json({ error: 'Required fields: employee_id, start_time, end_time, role' });
  }
  try {
    const result = await run(
      `INSERT INTO shifts (employee_id, start_time, end_time, role) VALUES (?, ?, ?, ?)`,
      [employee_id, start_time, end_time, role]
    );
    res.status(201).json({ id: result.id, message: 'Shift assigned successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Batch resolve shifts using Greedy Scheduling
app.post('/api/shifts/resolve', async (req, res) => {
  const { shifts } = req.body;
  if (!shifts || !Array.isArray(shifts)) {
    return res.status(400).json({ error: 'Please supply an array of shift objects' });
  }
  
  // The solver resolves overlapping shifts to find the maximum possible scheduling subset
  const optimized = resolveIntervalConflictsGreedily(shifts);
  const discardedCount = shifts.length - optimized.length;
  
  res.json({
    optimized,
    discardedCount,
    message: `Conflict resolution finished. Kept ${optimized.length} shifts, filtered out ${discardedCount} overlaps.`
  });
});

// Delete a shift
app.delete('/api/shifts/:id', async (req, res) => {
  try {
    const result = await run(`DELETE FROM shifts WHERE id = ?`, [req.params.id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Shift not found' });
    }
    res.json({ message: 'Shift deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- PERFORMANCE REVIEWS ---

app.get('/api/performance-reviews', async (req, res) => {
  try {
    const reviews = await query(`
      SELECT r.*, e.name as employee_name, rev.name as reviewer_name
      FROM performance_reviews r
      JOIN employees e ON r.employee_id = e.id
      JOIN employees rev ON r.reviewer_id = rev.id
      ORDER BY r.review_date DESC
    `);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/performance-reviews', async (req, res) => {
  const { employee_id, reviewer_id, review_date, rating, comments } = req.body;
  if (!employee_id || !reviewer_id || !review_date || !rating) {
    return res.status(400).json({ error: 'Required fields: employee_id, reviewer_id, review_date, rating' });
  }
  try {
    const result = await run(
      `INSERT INTO performance_reviews (employee_id, reviewer_id, review_date, rating, comments)
       VALUES (?, ?, ?, ?, ?)`,
      [employee_id, reviewer_id, review_date, rating, comments || '']
    );
    res.status(201).json({ id: result.id, message: 'Performance review added' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
