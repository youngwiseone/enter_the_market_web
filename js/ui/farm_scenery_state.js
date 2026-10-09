// Visual time follows work already spent today, including before energy refills.
// An exhausted farmer always sees night; resting resets the existing day counter.
export function getFarmSceneryPhase(state) {
  const player = state?.player || {};
  const maximum = Math.max(1, Number(player.energyMax) || 1);
  const energy = Math.max(0, Math.min(maximum, Number(player.energy) || 0));
  if (energy === 0) return 'night';
  const spent = Math.max(maximum - energy, Number(state?.dayEnergySpent) || 0);
  const progress = spent / maximum;
  if (progress < 0.25) return 'morning';
  if (progress < 0.5) return 'midday';
  if (progress < 0.75) return 'afternoon';
  return 'evening';
}

// Derived from existing saved achievements: no new migration or cash-spending
// requirement, and selling down inventory never removes an earned upgrade.
export function getFarmMilestones(state) {
  const sold = Math.max(0, Number(state?.totalItemsSold) || 0);
  const chapter = state?.player?.cookingChapter || {};
  const keepsakes = Array.isArray(chapter.keepsakes) ? chapter.keepsakes : [];
  const trading = sold >= 100 || !!state?.goalsClaimed?.['cash-1000000-boost'] || !!state?.goalFlags?.cash_millionaire;
  return {
    tier: trading ? 'market' : sold >= 25 ? 'established' : 'opening',
    farm: Number(state?.activeFarmId) === 2 ? 2 : 1,
    restaurant: Number(chapter.stage) >= 3 || keepsakes.includes('restaurant-crate'),
    flowers: keepsakes.includes('bea-flowers') || keepsakes.includes('festival-flowers'),
    mailbox: keepsakes.includes('rowan-mailbox')
  };
}
