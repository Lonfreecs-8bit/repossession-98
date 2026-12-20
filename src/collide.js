// Collisions strictes et glissantes (bible étape 3 §4) : le joueur est un cercle (capsule vue de dessus),
// les murs et meubles sont des boîtes alignées {minX, maxX, minZ, maxZ, off}.
// "off" désactive une boîte (porte ouverte, objet saisi).

export function box(minX, maxX, minZ, maxZ) {
  return { minX: Math.min(minX, maxX), maxX: Math.max(minX, maxX), minZ: Math.min(minZ, maxZ), maxZ: Math.max(minZ, maxZ), off: false };
}

// Repousse pos (Vector2 : x, y=z) hors de toutes les boîtes. Plusieurs passes pour les coins.
export function resolve(pos, r, boxes) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const b of boxes) {
      if (b.off) continue;
      const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(pos.y, b.maxZ));
      const dx = pos.x - cx, dz = pos.y - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 > r * r) continue;
      if (d2 > 1e-10) { // centre dehors : on pousse depuis le point le plus proche (glissement naturel)
        const d = Math.sqrt(d2), k = (r - d) / d;
        pos.x += dx * k; pos.y += dz * k;
      } else { // centre dedans : sortie par le côté le plus proche
        const pen = [pos.x - b.minX + r, b.maxX - pos.x + r, pos.y - b.minZ + r, b.maxZ - pos.y + r];
        const i = pen.indexOf(Math.min(...pen));
        if (i === 0) pos.x = b.minX - r; else if (i === 1) pos.x = b.maxX + r;
        else if (i === 2) pos.y = b.minZ - r; else pos.y = b.maxZ + r;
      }
      moved = true;
    }
    if (!moved) break;
  }
}
