/**
 * Compute all node IDs and virtual Family Knot IDs connected by direct bloodline
 * (ancestors, descendants) or direct spouse relationship to `targetMemberId`.
 */
export function getLineageHighlightSet(targetMemberId, members = [], marriages = []) {
  if (!targetMemberId) return null;

  const memberById = new Map();
  const childrenByParent = new Map();

  for (const m of members) {
    if (!m?.id) continue;
    memberById.set(m.id, m);
    if (m.ayah_id) {
      if (!childrenByParent.has(m.ayah_id)) childrenByParent.set(m.ayah_id, []);
      childrenByParent.get(m.ayah_id).push(m.id);
    }
    if (m.ibu_id) {
      if (!childrenByParent.has(m.ibu_id)) childrenByParent.set(m.ibu_id, []);
      childrenByParent.get(m.ibu_id).push(m.id);
    }
  }

  if (!memberById.has(targetMemberId)) return null;

  const nodeIds = new Set([targetMemberId]);

  // Walk upward (ancestors)
  const upQueue = [targetMemberId];
  while (upQueue.length > 0) {
    const curId = upQueue.shift();
    const cur = memberById.get(curId);
    if (!cur) continue;
    if (cur.ayah_id && !nodeIds.has(cur.ayah_id)) {
      nodeIds.add(cur.ayah_id);
      upQueue.push(cur.ayah_id);
    }
    if (cur.ibu_id && !nodeIds.has(cur.ibu_id)) {
      nodeIds.add(cur.ibu_id);
      upQueue.push(cur.ibu_id);
    }
  }

  // Walk downward (descendants)
  const downQueue = [targetMemberId];
  while (downQueue.length > 0) {
    const curId = downQueue.shift();
    const kids = childrenByParent.get(curId) || [];
    for (const kidId of kids) {
      if (!nodeIds.has(kidId)) {
        nodeIds.add(kidId);
        downQueue.push(kidId);
      }
    }
  }

  // Include direct spouses of the focused member
  for (const mar of marriages) {
    const p1 = mar.pasangan_1_id || mar.person1_id;
    const p2 = mar.pasangan_2_id || mar.person2_id;
    if (p1 === targetMemberId && p2) nodeIds.add(p2);
    if (p2 === targetMemberId && p1) nodeIds.add(p1);
  }
  for (const m of members) {
    if (m.ayah_id === targetMemberId && m.ibu_id) nodeIds.add(m.ibu_id);
    if (m.ibu_id === targetMemberId && m.ayah_id) nodeIds.add(m.ayah_id);
  }

  return nodeIds;
}
