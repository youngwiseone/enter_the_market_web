import { CHAPTER_PEOPLE } from '../content/cooking_chapter.js';
import { getChapterOffers } from '../state/cooking_chapter.js';
import { resolveResourcePath } from '../content/resource_paths.js';

const previousDeliveries = new WeakMap();

// Effects follow committed counters. They never settle deliveries or touch tiles.
export function renderFarmLife(state) {
  const chapter = state.player?.cookingChapter;
  const visitor = chapter?.active || getChapterOffers(state)[0];
  const completed = Math.max(0, Number(chapter?.completedRequests) || 0);
  for (const scenery of document.querySelectorAll('.farm-scenery')) {
    let life = scenery.querySelector('.farm-life');
    if (!life) {
      life = document.createElement('span');
      life.className = 'farm-life';
      const cat = document.createElement('span');
      cat.className = 'farm-life-cat';
      cat.title = 'The farm cat is resting by the fence';
      life.appendChild(cat);
      const portrait = document.createElement('img');
      portrait.className = 'farm-life-visitor';
      portrait.alt = '';
      life.appendChild(portrait);
      const delivery = document.createElement('span');
      delivery.className = 'farm-life-delivery';
      delivery.addEventListener('animationend', () => delivery.classList.remove('is-delivering'));
      life.appendChild(delivery);
      scenery.appendChild(life);
    }
    const portrait = life.querySelector('.farm-life-visitor');
    const person = visitor && CHAPTER_PEOPLE[visitor.person];
    portrait.hidden = !person;
    if (person) {
      const src = resolveResourcePath(person.portrait);
      if (portrait.getAttribute('src') !== src) portrait.src = src;
      portrait.title = `${person.name} ${chapter?.active ? 'is waiting for your delivery' : 'has a request in Goals'}`;
    }
    const previous = previousDeliveries.get(scenery);
    if (previous !== undefined && completed > previous) {
      const delivery = life.querySelector('.farm-life-delivery');
      delivery.classList.remove('is-delivering');
      // Repeated rendering does not restart this one-off effect.
      if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) delivery.classList.add('is-delivering');
    }
    previousDeliveries.set(scenery, completed);
    const description = person ? `. ${portrait.title}` : '';
    scenery.title += `${description}. A cat rests by the fence.`;
  }
}
