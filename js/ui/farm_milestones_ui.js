import { getFarmMilestones } from './farm_scenery_state.js';

export function ensureFarmSceneryStyles() {
  if (document.getElementById('farm-milestones-styles')) return;
  const link = document.createElement('link');
  link.id = 'farm-milestones-styles';
  link.rel = 'stylesheet';
  link.href = new URL('../../css/farm_milestones.css', import.meta.url).href;
  document.head.appendChild(link);
}

export function renderFarmMilestones(state) {
  ensureFarmSceneryStyles();
  const milestones = getFarmMilestones(state);
  const notes = document.getElementById('farm-notes');
  if (notes) {
    let description = document.getElementById('farm-milestone-description');
    if (!description) {
      description = document.createElement('details');
      description.id = 'farm-milestone-description';
      const summary = document.createElement('summary');
      summary.textContent = 'Garden milestones';
      description.appendChild(summary);
      description.appendChild(document.createElement('p'));
      notes.appendChild(description);
    }
    const earned = [milestones.tier !== 'opening' ? 'repaired fence and water tank' : 'a simple sign and rough fence', ...(milestones.tier === 'market' ? ['market stall'] : []), ...(milestones.restaurant ? ['Mina’s restaurant collection crate'] : []), ...(milestones.flowers ? ['Bea’s flowers'] : []), ...(milestones.mailbox ? ['Rowan’s mailbox'] : [])];
    const next = milestones.tier === 'opening' ? ' Sell 25 items to repair the fence and add a water tank.' : milestones.tier === 'established' ? ' Sell 100 items to build a market stall.' : '';
    description.querySelector('p').textContent = `Farm ${milestones.farm}: ${earned.join(', ')}.${next}`;
  }
  for (const scenery of document.querySelectorAll('.farm-scenery')) {
    scenery.dataset.farmTier = milestones.tier;
    scenery.dataset.farmNumber = String(milestones.farm);
    let structures = scenery.querySelector('.farm-milestone-structures');
    if (!structures) {
      structures = document.createElement('span');
      structures.className = 'farm-milestone-structures';
      scenery.appendChild(structures);
    }
    const features = ['fence', 'sign', ...(milestones.tier !== 'opening' ? ['tank'] : []), ...(milestones.tier === 'market' ? ['stall'] : []), ...(milestones.restaurant ? ['crate'] : []), ...(milestones.flowers ? ['flowers'] : []), ...(milestones.mailbox ? ['mailbox'] : [])];
    const key = features.join(',');
    if (structures.dataset.features !== key) {
      structures.replaceChildren(...features.map(feature => {
        const element = document.createElement('span');
        element.className = `farm-landmark farm-landmark-${feature}`;
        return element;
      }));
      structures.dataset.features = key;
    }
    scenery.title = `Farm ${milestones.farm}: ${milestones.tier === 'opening' ? 'First plantings — sell 25 items to repair the fence and add a water tank' : milestones.tier === 'established' ? 'Established garden — sell 100 items to build a market stall' : 'Market garden — your trading achievement built a stall'}${milestones.restaurant ? '. Mina’s restaurant collection crate' : ''}${milestones.flowers ? '. Bea’s flowers' : ''}${milestones.mailbox ? '. Rowan’s mailbox' : ''}.`;
  }
}
