/**
 * Utility functions for shift scheduling and conflict resolution.
 * Demonstrates Greedy Interval Scheduling algorithm and interval intersection checks.
 */

/**
 * Checks if two time intervals overlap.
 * Intervals are objects with { start, end } as Date objects or ISO strings.
 */
export const areIntervalsOverlapping = (start1, end1, start2, end2) => {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();

  // Overlap condition: start of one is before the end of the other, and vice versa.
  return s1 < e2 && s2 < e1;
};

/**
 * Detects all shift conflicts for a given employee.
 * A conflict occurs when two shifts assigned to the same employee overlap in time.
 * Returns an array of objects describing the conflicts.
 */
export const findShiftConflicts = (shifts) => {
  const conflicts = [];
  
  // Group shifts by employee
  const employeeShifts = {};
  shifts.forEach(shift => {
    if (!employeeShifts[shift.employee_id]) {
      employeeShifts[shift.employee_id] = [];
    }
    employeeShifts[shift.employee_id].push(shift);
  });

  // For each employee, check for overlaps pairwise
  Object.keys(employeeShifts).forEach(empId => {
    const list = employeeShifts[empId];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const s1 = list[i];
        const s2 = list[j];
        
        if (areIntervalsOverlapping(s1.start_time, s1.end_time, s2.start_time, s2.end_time)) {
          conflicts.push({
            employee_id: parseInt(empId, 10),
            employee_name: s1.employee_name,
            shift1: s1,
            shift2: s2,
            message: `Conflict detected: '${s1.role}' (${s1.start_time} to ${s1.end_time}) overlaps with '${s2.role}' (${s2.start_time} to ${s2.end_time}).`
          });
        }
      }
    }
  });

  return conflicts;
};

/**
 * Greedy Interval Scheduling Algorithm.
 * Resolves overlapping shift requests by selecting the maximum set of mutually compatible shifts.
 * 
 * Algorithm:
 * 1. Sort the shifts by their end times (earliest end time first).
 * 2. Select the first shift.
 * 3. Iterate through remaining shifts; select the next shift whose start time is >= end time of the last selected shift.
 * 
 * Returns the list of selected (non-overlapping) shifts.
 */
export const resolveIntervalConflictsGreedily = (shifts) => {
  if (!shifts || shifts.length === 0) return [];

  // Parse dates to timestamps and sort shifts by end_time ascending
  const sortedShifts = [...shifts].map(s => ({
    ...s,
    startMs: new Date(s.start_time).getTime(),
    endMs: new Date(s.end_time).getTime()
  })).sort((a, b) => a.endMs - b.endMs);

  const selected = [];
  
  // Select the first shift
  let lastEnd = 0;

  for (const shift of sortedShifts) {
    if (shift.startMs >= lastEnd) {
      selected.push(shift);
      lastEnd = shift.endMs;
    }
  }

  // Clean up temporary MS variables before returning
  return selected.map(({ startMs, endMs, ...rest }) => rest);
};
