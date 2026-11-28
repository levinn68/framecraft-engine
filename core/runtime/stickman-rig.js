export function solve2BoneIK(rootX, rootY, targetX, targetY, len1, len2, bendDir = 1) {
  const dx = targetX - rootX;
  const dy = targetY - rootY;
  const dist = Math.max(0.0001, Math.min(len1 + len2 - 0.001, Math.hypot(dx, dy)));
  const baseAngle = Math.atan2(dy, dx);
  const cosA = (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist);
  const angleA = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const jointAngle = baseAngle + bendDir * angleA;
  const midX = rootX + Math.cos(jointAngle) * len1;
  const midY = rootY + Math.sin(jointAngle) * len1;
  const endAngle = Math.atan2(targetY - midY, targetX - midX);
  return { midX, midY, endX: midX + Math.cos(endAngle) * len2, endY: midY + Math.sin(endAngle) * len2 };
}

export function applyHitStop(t, impactTime, freezeDuration = 0.09) {
  if (t < impactTime) return t;
  if (t < impactTime + freezeDuration) return impactTime;
  return t - freezeDuration;
}

export function drawStickman(ctx, pose, { color = '#FFFFFF', accent = '#EF4444', lineWidth = 8, headRadius = 18 } = {}) {
  const { hip, shoulder, head, leftHand, rightHand, leftFoot, rightFoot } = pose;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.lineWidth = lineWidth;
  ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(shoulder.x, shoulder.y); ctx.stroke();
  const lArm = solve2BoneIK(shoulder.x, shoulder.y, leftHand.x, leftHand.y, 44, 42, -1);
  const rArm = solve2BoneIK(shoulder.x, shoulder.y, rightHand.x, rightHand.y, 44, 42, 1);
  const lLeg = solve2BoneIK(hip.x, hip.y, leftFoot.x, leftFoot.y, 52, 50, 1);
  const rLeg = solve2BoneIK(hip.x, hip.y, rightFoot.x, rightFoot.y, 52, 50, -1);
  for (const [start, limb] of [[shoulder, lArm], [shoulder, rArm], [hip, lLeg], [hip, rLeg]]) {
    ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(limb.midX, limb.midY); ctx.lineTo(limb.endX, limb.endY); ctx.stroke();
  }
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(head.x, head.y, headRadius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = Math.max(3, lineWidth * 0.45);
  ctx.beginPath(); ctx.moveTo(head.x - headRadius * 0.85, head.y - 2); ctx.lineTo(head.x + headRadius * 0.85, head.y - 2); ctx.stroke();
  ctx.restore();
}
