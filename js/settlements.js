export class Settlement {
  constructor({ id, label, gx, gy, color = '#38bdf8' }) {
    this.id = id;
    this.label = label;
    this.gx = gx;
    this.gy = gy;
    this.color = color;
  }
}

export const DEFAULT_SETTLEMENTS = [
  { id: 's1', label: 'A', gx: 3, gy: 3, color: '#38bdf8' },
  { id: 's2', label: 'B', gx: 9, gy: 4, color: '#22c55e' },
  { id: 's3', label: 'C', gx: 6, gy: 9, color: '#f59e0b' },
  { id: 's4', label: 'D', gx: 13, gy: 8, color: '#a855f7' },
  { id: 's5', label: 'E', gx: 4, gy: 13, color: '#ec4899' },
];

export class SettlementManager {
  constructor(initialSettlements = DEFAULT_SETTLEMENTS) {
    this.settlements = [];
    this.labels = new Set();

    initialSettlements.forEach((config) => this.add(config));
  }

  add(config) {
    const label = String(config.label).trim();
    if (!label || this.labels.has(label)) {
      throw new Error(`Settlement label "${label}" must be non-empty and unique.`);
    }

    const settlement = new Settlement({
      id: config.id ?? `s-${this.settlements.length + 1}`,
      label,
      gx: config.gx,
      gy: config.gy,
      color: config.color ?? '#38bdf8',
    });

    this.settlements.push(settlement);
    this.labels.add(label);
    return settlement;
  }

  getAll() {
    return this.settlements;
  }

  getAt(gx, gy) {
    return this.settlements.find((s) => s.gx === gx && s.gy === gy) ?? null;
  }
}
