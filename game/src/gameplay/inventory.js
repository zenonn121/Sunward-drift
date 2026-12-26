// Satchel, relics, crafting and rover/glider upgrades.

export function createInventory() {
  return {
    items: { spark: 1, crate: 0, shard: 0, gear: 0, glassfin: 0, windcloth: 0, ember: 0, relic: 0, coin: 0 },
    xp: 0,
    level: 1,
    crafted: { boost: false, glider: false, stamina: false },
  };
}

export function addItem(inv, key, n = 1) {
  inv.items[key] = (inv.items[key] || 0) + n;
}

export function grantXp(inv, amount) {
  inv.xp += amount;
  const need = inv.level * 40;
  if (inv.xp >= need) {
    inv.xp -= need;
    inv.level += 1;
    return true;
  }
  return false;
}

export function tryCraft(inv) {
  const notes = [];
  if (!inv.crafted.boost && inv.items.gear >= 1 && inv.items.shard >= 1) {
    inv.crafted.boost = true;
    notes.push('Crafted Solar Boost for the rover.');
  }
  if (!inv.crafted.glider && inv.items.windcloth >= 1 && inv.items.shard >= 2) {
    inv.crafted.glider = true;
    notes.push('Crafted the thermal glider.');
  }
  if (!inv.crafted.stamina && inv.items.glassfin >= 2) {
    inv.crafted.stamina = true;
    notes.push('Glassfin broth: stamina recovers faster.');
  }
  return notes;
}
