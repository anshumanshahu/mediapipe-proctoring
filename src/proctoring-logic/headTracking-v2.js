// ============================================
// HEAD TRACKING LOGIC - VERSION 2
// ============================================
// Alternative head tracking for ProctoringTest

export function getHeadPoseV2(result) {
  const matrix = result.facialTransformationMatrixes?.[0];

  if (!matrix) return null;

  const m = (r, c) => matrix.at(r, c);

  const r00 = m(0, 0);
  const r10 = m(1, 0);
  const r20 = m(2, 0);
  const r21 = m(2, 1);
  const r22 = m(2, 2);

  const yaw = Math.atan2(
    -r20,
    Math.sqrt(r00 * r00 + r10 * r10)
  );

  const pitch = Math.atan2(r21, r22);
  const roll = Math.atan2(m(1, 0), m(0, 0));

  const toDegrees = (angle) => angle * (180 / Math.PI);

  return {
    yaw: toDegrees(yaw),
    pitch: toDegrees(pitch),
    roll: toDegrees(roll),
  };
}

export function classifyHeadDirectionV2(headYaw, headPitch, config) {
  let head = "CENTER";

  if (headYaw > config.HEAD_YAW_THRESHOLD) {
    head = "LEFT";
  } else if (headYaw < -config.HEAD_YAW_THRESHOLD) {
    head = "RIGHT";
  } else if (headPitch > config.HEAD_PITCH_THRESHOLD) {
    head = "DOWN";
  } else if (headPitch < -config.HEAD_PITCH_THRESHOLD) {
    head = "UP";
  }

  return head;
}
