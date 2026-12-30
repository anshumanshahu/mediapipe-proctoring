// ============================================
// MATHEMATICAL HELPERS - VERSION 2
// ============================================
// Alternative math utilities for ProctoringTest

export function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  return sorted.length % 2
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function averageIris(landmarks, ids) {
  return {
    x: ids.reduce((sum, i) => sum + landmarks[i].x, 0) / ids.length,
    y: ids.reduce((sum, i) => sum + landmarks[i].y, 0) / ids.length,
  };
}
