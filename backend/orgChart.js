import { query } from './db.js';

/**
 * Builds a hierarchical organization chart starting from the top-level nodes (typically employees with no manager).
 * Uses Depth-First Search (DFS) to recursively attach subordinates to their respective managers.
 */
export const buildOrgChart = async () => {
  // Fetch all employees with minimal details needed for org chart
  const employees = await query(`
    SELECT e.id, e.name, e.role, e.email, e.manager_id, d.name as department
    FROM employees e
    LEFT JOIN departments d ON e.department_id = d.id
    WHERE e.status = 'Active'
  `);

  // Create a map for fast lookup by employee ID
  const employeeMap = {};
  employees.forEach(emp => {
    employeeMap[emp.id] = {
      ...emp,
      subordinates: []
    };
  });

  const roots = [];

  // Reconstruct tree structure
  employees.forEach(emp => {
    const mapped = employeeMap[emp.id];
    if (emp.manager_id === null) {
      // Root level (e.g., CEO)
      roots.push(mapped);
    } else {
      const manager = employeeMap[emp.manager_id];
      if (manager) {
        manager.subordinates.push(mapped);
      } else {
        // Fallback if manager doesn't exist or is inactive, treat as root
        roots.push(mapped);
      }
    }
  });

  // Sort subordinates by name to maintain order
  const sortTree = (node) => {
    node.subordinates.sort((a, b) => a.name.localeCompare(b.name));
    node.subordinates.forEach(sortTree);
  };
  roots.forEach(sortTree);

  return roots;
};

/**
 * Alternative DFS traversal function returning flattened path from top to a given employee.
 * Useful for building breadcrumbs or checking compliance reporting lines.
 */
export const getReportingChain = async (employeeId) => {
  const employees = await query('SELECT id, name, manager_id, role FROM employees');
  const empMap = new Map(employees.map(e => [e.id, e]));
  
  const chain = [];
  let currentId = parseInt(employeeId, 10);
  
  while (currentId && empMap.has(currentId)) {
    const emp = empMap.get(currentId);
    chain.push({
      id: emp.id,
      name: emp.name,
      role: emp.role
    });
    currentId = emp.manager_id;
  }
  
  return chain; // Returns [Employee -> Manager -> Director -> CEO]
};
