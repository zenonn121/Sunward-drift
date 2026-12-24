// Trauma shake, eased pops and feedback tiers. Shake rides on the camera after follow.

export function createFeel() {
  return { trauma: 0, decay: 1.35, strength: 0.7, t: 0, pop: 0 };
}

export function addTrauma(feel, amount) {
  feel.trauma = Math.min(1, feel.trauma + Math.max(0, amount));
}

export function updateFeel(feel, dt) {
  feel.t += dt;
  feel.trauma = Math.max(0, feel.trauma - feel.decay * dt);
  if (feel.pop > 0) feel.pop = Math.max(0, feel.pop - dt);
  const shake = feel.trauma * feel.trauma * feel.strength;
  return {
    x: Math.sin(feel.t * 17) * 0.18 * shake,
    y: Math.sin(feel.t * 23) * 0.12 * shake,
    roll: Math.sin(feel.t * 13) * 0.03 * shake,
  };
}

export function feedback(feel, tier) {
  if (tier === 'small') addTrauma(feel, 0.12);
  else if (tier === 'medium') { addTrauma(feel, 0.32); feel.pop = 0.16; }
  else addTrauma(feel, 0.7);
}
