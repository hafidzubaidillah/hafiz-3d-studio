// Per-frame pose ownership. Exactly one writer owns each actor's authoritative
// pose; additive layers and final authored tracks stay outside that write.
export const POSE_OWNER = Object.freeze({
  SHOT: 'shot',
  PROCEDURAL: 'procedural',
  STRIDE: 'stride',
  PIVOT: 'pivot',
  DANCE: 'dance'
});

const active = (clip, t, duration) =>
  t >= clip.start && (t < clip.end || (t === duration && clip.end === duration));
const running = (clip, t) => clip.start <= t && t < clip.end;

export function activePerformance(actorId, clips, t, duration) {
  return clips.find(clip => clip.actor === actorId && active(clip, t, duration)) ?? null;
}

export function poseOwner(clip, motionPlan) {
  if (!clip) return POSE_OWNER.SHOT;
  const plan = motionPlan?.get(clip);
  if (plan) return plan.c.locomotion === 'pivot' ? POSE_OWNER.PIVOT : POSE_OWNER.STRIDE;
  return clip.action === 'dance' ? POSE_OWNER.DANCE : POSE_OWNER.PROCEDURAL;
}

export function solverOwnsPose(owner) {
  return owner === POSE_OWNER.STRIDE || owner === POSE_OWNER.PIVOT || owner === POSE_OWNER.DANCE;
}

// Resolve ownership for every actor before any pose writer runs.
export function resolvePoseOwners(actors, clips, motionPlan, t, duration, fallbackAction = () => undefined) {
  const owners = new Map();
  for (const actorId of actors.keys()) {
    const clip = activePerformance(actorId, clips, t, duration);
    const secondaryClip = clips.find(candidate => candidate.actor === actorId && running(candidate, t));
    owners.set(actorId, {
      clip,
      owner: poseOwner(clip, motionPlan),
      action: secondaryClip?.action ?? fallbackAction(actorId)
    });
  }
  return owners;
}

// Run the pose stages in ownership order:
// 1. Non-authoritative performance layers and the procedural pose writer.
// 2. Secondary motion only where it is the fallback owner's additive layer.
// 3. The authoritative stride/pivot or dance solver, which fully replaces its joints.
export function applyPoseFrame({
  actors,
  clips,
  motionPlan,
  t,
  duration,
  fallbackAction,
  owners,
  applyPerformance,
  secondary,
  stridePose,
  dancePose
}) {
  const resolved = owners ?? resolvePoseOwners(actors, clips, motionPlan, t, duration, fallbackAction);
  applyPerformance(actors, clips, t, duration, resolved);
  for (const [actorId, actor] of actors) {
    const info = resolved.get(actorId);
    if (info && !solverOwnsPose(info.owner)) secondary?.(actorId, actor, info);
  }
  for (const [actorId, actor] of actors) {
    const info = resolved.get(actorId);
    if (!info) continue;
    if (info.owner === POSE_OWNER.STRIDE || info.owner === POSE_OWNER.PIVOT) {
      stridePose(actor, motionPlan.get(info.clip), t);
    } else if (info.owner === POSE_OWNER.DANCE) {
      dancePose(actor, info.clip, t);
    }
  }
  return resolved;
}
