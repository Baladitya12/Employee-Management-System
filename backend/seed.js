import { initDb, run } from './db.js';

const seed = async () => {
  try {
    console.log('Seeding database...');
    await initDb();

    // 1. Seed Departments
    const depts = [
      { name: 'Executive Office', manager_id: null, budget: 1500000 },
      { name: 'Engineering', manager_id: null, budget: 800000 },
      { name: 'Human Resources', manager_id: null, budget: 250000 },
      { name: 'Finance', manager_id: null, budget: 350000 },
      { name: 'Operations', manager_id: null, budget: 400000 }
    ];

    const deptIds = {};
    for (const d of depts) {
      const res = await run(
        `INSERT INTO departments (name, manager_id, budget) VALUES (?, ?, ?)`,
        [d.name, d.manager_id, d.budget]
      );
      deptIds[d.name] = res.id;
    }

    // 2. Seed Employees (Hierarchical)
    // Level 1: CEO
    const ceoRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Sophia Vance', 'sophia.vance@company.com', deptIds['Executive Office'], null, 'CEO', '2024-01-15', 250000, 'Active']
    );
    const ceoId = ceoRes.id;
    await run(`UPDATE departments SET manager_id = ? WHERE name = ?`, [ceoId, 'Executive Office']);

    // Level 2: Directors reporting to CEO
    const engDirRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['John Doe', 'john.doe@company.com', deptIds['Engineering'], ceoId, 'Engineering Director', '2024-02-10', 160000, 'Active']
    );
    const engDirId = engDirRes.id;
    await run(`UPDATE departments SET manager_id = ? WHERE name = ?`, [engDirId, 'Engineering']);

    const hrMgrRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Emma Watson', 'emma.watson@company.com', deptIds['Human Resources'], ceoId, 'HR Director', '2024-03-01', 110000, 'Active']
    );
    const hrDirId = hrMgrRes.id;
    await run(`UPDATE departments SET manager_id = ? WHERE name = ?`, [hrDirId, 'Human Resources']);

    const finDirRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Frank Miller', 'frank.miller@company.com', deptIds['Finance'], ceoId, 'Finance Director', '2024-02-20', 125000, 'Active']
    );
    const finDirId = finDirRes.id;
    await run(`UPDATE departments SET manager_id = ? WHERE name = ?`, [finDirId, 'Finance']);

    const opsDirRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Elena Rostova', 'elena.rostova@company.com', deptIds['Operations'], ceoId, 'Operations Director', '2024-04-12', 120000, 'Active']
    );
    const opsDirId = opsDirRes.id;
    await run(`UPDATE departments SET manager_id = ? WHERE name = ?`, [opsDirId, 'Operations']);

    // Level 3: Managers and Leads
    const engMgrRes = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Alice Smith', 'alice.smith@company.com', deptIds['Engineering'], engDirId, 'Engineering Manager', '2024-05-01', 120000, 'Active']
    );
    const engMgrId = engMgrRes.id;

    // Level 4: Staff/Engineers/Associates
    const emp1 = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Bob Jones', 'bob.jones@company.com', deptIds['Engineering'], engMgrId, 'Senior Frontend Engineer', '2024-06-15', 95000, 'Active']
    );
    const bobId = emp1.id;

    const emp2 = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Charlie Brown', 'charlie.brown@company.com', deptIds['Engineering'], engMgrId, 'Backend Developer', '2024-07-01', 85000, 'Active']
    );
    const charlieId = emp2.id;

    const emp3 = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['David Miller', 'david.miller@company.com', deptIds['Human Resources'], hrDirId, 'HR Specialist', '2024-08-01', 65000, 'Active']
    );

    const emp4 = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Grace Hopper', 'grace.hopper@company.com', deptIds['Finance'], finDirId, 'Financial Analyst', '2024-05-18', 75000, 'Active']
    );

    const emp5 = await run(
      `INSERT INTO employees (name, email, department_id, manager_id, role, hire_date, salary, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Kevin Durant', 'kevin.durant@company.com', deptIds['Operations'], opsDirId, 'Logistics Lead', '2024-06-20', 80000, 'Active']
    );
    const kevinId = emp5.id;

    // 3. Seed Performance Reviews
    const reviews = [
      { employee_id: bobId, reviewer_id: engMgrId, date: '2025-12-01', rating: 5, comments: 'Outstanding contributions to frontend architecture.' },
      { employee_id: charlieId, reviewer_id: engMgrId, date: '2025-12-05', rating: 4, comments: 'Solid execution. Great team collaborator.' },
      { employee_id: engMgrId, reviewer_id: engDirId, date: '2025-12-10', rating: 4, comments: 'Successfully managed engineering milestones and delivery.' }
    ];

    for (const r of reviews) {
      await run(
        `INSERT INTO performance_reviews (employee_id, reviewer_id, review_date, rating, comments) 
         VALUES (?, ?, ?, ?, ?)`,
        [r.employee_id, r.reviewer_id, r.date, r.rating, r.comments]
      );
    }

    // 4. Seed Shifts (with some intentional overlaps to test the conflict resolver)
    const shifts = [
      // Bob: Standard Shift 1
      { employee_id: bobId, start: '2026-06-22T08:00', end: '2026-06-22T16:00', role: 'Support Shift' },
      // Bob: Standard Shift 2 (no overlap)
      { employee_id: bobId, start: '2026-06-23T08:00', end: '2026-06-23T16:00', role: 'Feature Dev Shift' },
      
      // Charlie: Conflicting Shifts on same day
      { employee_id: charlieId, start: '2026-06-22T09:00', end: '2026-06-22T17:00', role: 'Database Maintenance' },
      // This shift overlaps with the one above (14:00 to 22:00 overlaps from 14:00 to 17:00)
      { employee_id: charlieId, start: '2026-06-22T14:00', end: '2026-06-22T22:00', role: 'On-Call Operations' },
      
      // Kevin: Logistics Shift
      { employee_id: kevinId, start: '2026-06-22T06:00', end: '2026-06-22T14:00', role: 'Morning dispatch' },
      // Overlap by 1 hour (13:00 to 21:00 overlaps 13:00 to 14:00)
      { employee_id: kevinId, start: '2026-06-22T13:00', end: '2026-06-22T21:00', role: 'Evening dispatch' }
    ];

    for (const s of shifts) {
      await run(
        `INSERT INTO shifts (employee_id, start_time, end_time, role) VALUES (?, ?, ?, ?)`,
        [s.employee_id, s.start, s.end, s.role]
      );
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seed();
