// M3 - Pure function
function pointsFor({ basePoints, timeLimitMs, elapsedMs, isCorrect }) {
  if (!isCorrect) return 0;
  if (elapsedMs > timeLimitMs) return 0;
  if (elapsedMs < 0) elapsedMs = 0;
  const ratio = 1 - elapsedMs / (2 * timeLimitMs);
  return Math.round(basePoints * ratio);
}
module.exports = { pointsFor };