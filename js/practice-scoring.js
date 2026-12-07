function createPracticeScore() {
  return { right: 0, wrong: 0, streak: 0, best: 0, hints: 0 };
}

function recordPracticeAnswer(score, isCorrect) {
  const next = { ...score };
  if (isCorrect) {
    next.right += 1;
    next.streak += 1;
    next.best = Math.max(next.best, next.streak);
  } else {
    next.wrong += 1;
    next.streak = 0;
  }
  return next;
}

function recordPracticeHint(score) {
  return { ...score, hints: score.hints + 1 };
}

function calculatePracticeScore(score) {
  const total = score.right + score.wrong;
  const accuracy = total ? score.right / total : 0;
  const points = Math.max(0, score.right * 10 + score.best * 2 - score.hints * 2);
  const stars = accuracy >= 0.9 ? 3 : accuracy >= 0.7 ? 2 : 1;
  return { points, accuracy, stars, total };
}
