// The story and the rules share the same thresholds. Abilities are derived
// from level, so previous saves benefit too and replaying a scene pays nothing.
export const skills = {
  compost: { level:4, name:'Bea’s compost', prop:'compost', cue:'Merge beside a sprout!', tip:'Merge beside plants with 2+ days left to speed them up by a day.' },
  lamp: { level:7, name:'Market lantern', prop:'lamp', cue:'Centre plot sells for ×2!', tip:'Sell from the lit centre plot for double. Orders pay their usual rate.' },
  cart: { level:12, name:'Rowan’s cart', prop:'cart', cue:'Move one ripe crop a day.', tip:'Once a day, drag a ripe crop to empty soil. Try the lantern!' },
  captain: { level:18, name:'Captain Crow', preview:'A new ally', prop:'crow', cue:'Tap for two safe days!', tip:'Tap the crow to keep your crops safe today and tomorrow.' },
  soup: { level:23, name:'Mum’s soup', preview:'A hot meal', prop:'soup', cue:'Deliveries give +2 energy.', tip:'Deliver an order to recover 2 energy, up to your limit.' },
  lights: { level:27, name:'Home lights', prop:'lamp', cue:'Middle row sells for ×2!', tip:'All three middle plots now pay double when you sell.' },
  market: { level:31, name:'Night market', prop:'lamp', cue:'Lit plots sell for ×3!', tip:'Sell from any lit plot for triple the normal price.' }
};
export const skillAt = level=>Object.values(skills).find(skill=>skill.level===level);

export function lanternRate(player,index,meta) {
  if(meta?.luckyDip)return 1;
  if (!player?.garden || player.garden.enabled===false) return 1;
  const level=player.playerLevel || 1;
  const lit=(index===24 && level>=skills.lamp.level) ||
    ((index===23 || index===25) && level>=skills.lights.level);
  return lit ? (level>=skills.market.level ? 3 : 2) : 1;
}

// Orthogonal neighbours in the same 7×7 field. Edges never wrap.
export function beside(a,b) {
  return Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7))===1;
}
