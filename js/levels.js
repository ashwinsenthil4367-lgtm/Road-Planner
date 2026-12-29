export const LEVELS = [
  {
    id: 1,
    name: 'First Roads',
    description: 'Connect 5 settlements with no obstacles and no timer.',
    unlocked: true,
    hasTimer: false,
    budget: 300,
    settlements: [
      { id: 's1', label: 'A', gx: 3, gy: 4, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 8, gy: 3, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 13, gy: 5, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 6, gy: 10, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 11, gy: 11, color: '#ec4899' },
    ],
    obstacles: [],
  },
  {
    id: 2,
    name: 'Shifting Ground',
    description: '6 settlements, 90s timer. Two settlements shift every 20s.',
    unlocked: true,
    hasTimer: true,
    timeLimit: 90,
    shiftInterval: 20,
    shiftingSettlements: {
      s2: [
        { gx: 7, gy: 2 },
        { gx: 10, gy: 5 },
      ],
      s5: [
        { gx: 9, gy: 12 },
        { gx: 6, gy: 13 },
      ],
    },
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 4, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 7, gy: 2, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 12, gy: 4, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 3, gy: 11, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 9, gy: 12, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 14, gy: 10, color: '#14b8a6' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 5.5, gy: 7.0, radius: 1.5 },
      { id: 'obs-2', type: 'lake', gx: 10.8, gy: 7.5, radius: 1.4 },
      { id: 'obs-3', type: 'obstacle', gx: 8.0, gy: 4.5, radius: 0.8 },
    ],
  },
  {
    id: 3,
    name: 'Tight Budget',
    description: '8 settlements, 3 lakes, strict budget, max 3 failed checks.',
    unlocked: false,
    hasTimer: false,
    maxFailedChecks: 3,
    budgetMultiplier: 1.05,
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 2, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 7, gy: 2, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 13, gy: 3, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 3, gy: 7, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 9, gy: 7, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 14, gy: 8, color: '#14b8a6' },
      { id: 's7', label: 'G', gx: 5, gy: 13, color: '#f97316' },
      { id: 's8', label: 'H', gx: 12, gy: 13, color: '#eab308' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 5.5, gy: 4.5, radius: 1.2 },
      { id: 'obs-2', type: 'lake', gx: 11.2, gy: 5.5, radius: 1.2 },
      { id: 'obs-3', type: 'lake', gx: 8.5, gy: 10.5, radius: 1.3 },
    ],
  },
  {
    id: 4,
    name: 'Master Planner',
    description: '9 settlements, 2 lakes, 1 shifting settlement, 120s timer, strict budget.',
    unlocked: false,
    hasTimer: true,
    timeLimit: 120,
    shiftInterval: 20,
    budgetMultiplier: 1.08,
    shiftingSettlements: {
      s5: [
        { gx: 8, gy: 7 },
        { gx: 10, gy: 9 },
      ],
    },
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 2, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 7, gy: 2, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 13, gy: 2, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 3, gy: 7, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 8, gy: 7, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 14, gy: 7, color: '#14b8a6' },
      { id: 's7', label: 'G', gx: 2, gy: 13, color: '#f97316' },
      { id: 's8', label: 'H', gx: 8, gy: 13, color: '#eab308' },
      { id: 's9', label: 'I', gx: 14, gy: 13, color: '#6366f1' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 5.5, gy: 4.8, radius: 1.3 },
      { id: 'obs-2', type: 'lake', gx: 11.2, gy: 10.2, radius: 1.35 },
    ],
  },
];

export function getLevelById(id) {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function unlockLevel(id) {
  const level = LEVELS.find((lvl) => lvl.id === id);
  if (level) {
    level.unlocked = true;
  }
}
