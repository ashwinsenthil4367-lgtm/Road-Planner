export const LEVELS = [
  {
    id: 1,
    name: 'Valley Crossing',
    description: 'Connect 5 settlements around a central lake.',
    unlocked: true,
    settlements: [
      { id: 's1', label: 'A', gx: 3, gy: 3, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 9, gy: 4, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 6, gy: 9, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 13, gy: 8, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 4, gy: 13, color: '#ec4899' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 6.2, gy: 6.2, radius: 1.35 },
      { id: 'obs-2', type: 'obstacle', gx: 10.5, gy: 6.5, radius: 0.9 },
      { id: 'obs-3', type: 'lake', gx: 8.5, gy: 11.2, radius: 1.2 },
    ],
  },
  {
    id: 2,
    name: 'Twin Lakes',
    description: 'Navigate between two large lakes with 6 settlements.',
    unlocked: true,
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 4, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 7, gy: 2, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 12, gy: 4, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 3, gy: 11, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 9, gy: 12, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 14, gy: 10, color: '#14b8a6' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 5.5, gy: 7.0, radius: 1.6 },
      { id: 'obs-2', type: 'lake', gx: 10.8, gy: 7.5, radius: 1.5 },
      { id: 'obs-3', type: 'obstacle', gx: 8.0, gy: 4.5, radius: 0.8 },
    ],
  },
  {
    id: 3,
    name: 'Highland Pass',
    description: 'Rocky terrain separates mountain settlements.',
    unlocked: false,
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 2, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 8, gy: 3, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 14, gy: 3, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 4, gy: 9, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 10, gy: 9, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 7, gy: 14, color: '#14b8a6' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'obstacle', gx: 5.0, gy: 5.5, radius: 1.1 },
      { id: 'obs-2', type: 'obstacle', gx: 11.0, gy: 5.5, radius: 1.1 },
      { id: 'obs-3', type: 'lake', gx: 7.5, gy: 8.5, radius: 1.2 },
      { id: 'obs-4', type: 'obstacle', gx: 5.5, gy: 12.0, radius: 0.9 },
    ],
  },
  {
    id: 4,
    name: 'Grand Archipelago',
    description: 'Connect 7 coastal towns across scattered islands.',
    unlocked: false,
    settlements: [
      { id: 's1', label: 'A', gx: 2, gy: 3, color: '#38bdf8' },
      { id: 's2', label: 'B', gx: 6, gy: 2, color: '#22c55e' },
      { id: 's3', label: 'C', gx: 12, gy: 3, color: '#f59e0b' },
      { id: 's4', label: 'D', gx: 15, gy: 7, color: '#a855f7' },
      { id: 's5', label: 'E', gx: 11, gy: 12, color: '#ec4899' },
      { id: 's6', label: 'F', gx: 5, gy: 13, color: '#14b8a6' },
      { id: 's7', label: 'G', gx: 8, gy: 7, color: '#f97316' },
    ],
    obstacles: [
      { id: 'obs-1', type: 'lake', gx: 4.5, gy: 6.5, radius: 1.3 },
      { id: 'obs-2', type: 'lake', gx: 11.5, gy: 7.0, radius: 1.4 },
      { id: 'obs-3', type: 'lake', gx: 8.0, gy: 10.5, radius: 1.2 },
      { id: 'obs-4', type: 'obstacle', gx: 9.0, gy: 4.0, radius: 0.85 },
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
