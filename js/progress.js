const STORAGE_KEY = 'road-planner-progress';

export function calculateScoreAndStars({
  efficiency,
  remainingBudget,
  totalBudget,
  remainingTime,
  timeLimit,
}) {
  const eff = efficiency ?? 100;
  const baseScore = 500;
  const efficiencyBonus = eff * 5;
  const budgetBonus =
    totalBudget > 0 ? Math.round((Math.max(0, remainingBudget) / totalBudget) * 300) : 0;
  const timeBonus =
    timeLimit > 0 ? Math.round((Math.max(0, remainingTime) / timeLimit) * 200) : 0;

  const score = baseScore + efficiencyBonus + budgetBonus + timeBonus;

  let stars = 1;
  if (eff >= 95 || score >= 1100) {
    stars = 3;
  } else if (eff >= 80 || score >= 850) {
    stars = 2;
  }

  return { score, stars };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { unlocked: [1, 2], levels: {} };
  } catch {
    return { unlocked: [1, 2], levels: {} };
  }
}

export function saveLevelProgress(levelId, { score, stars }, nextLevelId = null) {
  const progress = loadProgress();
  const prev = progress.levels[levelId];

  progress.levels[levelId] = {
    score: prev ? Math.max(prev.score, score) : score,
    stars: prev ? Math.max(prev.stars, stars) : stars,
  };

  if (nextLevelId && !progress.unlocked.includes(nextLevelId)) {
    progress.unlocked.push(nextLevelId);
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function applySavedProgress(levels) {
  const progress = loadProgress();
  levels.forEach((lvl) => {
    if (progress.unlocked.includes(lvl.id)) {
      lvl.unlocked = true;
    }
    const saved = progress.levels[lvl.id];
    if (saved) {
      lvl.bestScore = saved.score;
      lvl.bestStars = saved.stars;
    }
  });
}
