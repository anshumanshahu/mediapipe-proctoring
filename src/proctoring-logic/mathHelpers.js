// ============================================
// MATHEMATICAL HELPERS
// ============================================

export function median(values) {
  if (!values.length) return 0;

  const sorted = [...values].sort((a, b) => a - b);

  return sorted[Math.floor(sorted.length / 2)];
}

export function averageLandmark(landmarks, indexes) {
  const points = indexes
    .map((index) => landmarks[index])
    .filter(Boolean);

  if (!points.length) return null;

  return {
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  };
}
