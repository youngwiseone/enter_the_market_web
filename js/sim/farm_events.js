// Optional calendar offers: prices, growth and ordinary crops are unaffected.
export const FARM_EVENTS = [
  { id: 'soup-festival', title: 'Village soup festival', person: 'nell', requirements: [{ itemId: 101, quantity: 2 }], reward: 24, dialogue: 'The village is sharing warm lunches. Two Garden Soups would make a lovely contribution.', completion: 'Your soups were a festival favourite. Thank you for joining in!' },
  { id: 'restaurant-service', title: 'Restaurant garden service', person: 'mina', requirements: [{ itemId: 2, quantity: 3 }, { itemId: 5, quantity: 3 }], reward: 60, dialogue: 'I am planning a garden service ahead of time. Would you reserve three tomatoes and three potatoes for my menu?', completion: 'The service went beautifully. Our guests loved knowing where their food grew.' },
  { id: 'flower-week', title: 'Garden flower week', person: 'nell', requirements: [{ itemId: 103, quantity: 1 }], reward: 52, keepsake: 'festival-flowers', dialogue: 'Our gardeners are planting the village borders. A Pumpkin Mash would fuel the afternoon; I have a festival flower pot for you.', completion: 'The village looks brighter! Here is your festival flower pot.' }
];
export function getFarmEventCalendar(currentDay, firstStartDay) {
  const today = Math.max(1, Math.floor(Number(currentDay) || 1));
  const first = Math.max(1, Math.floor(Number(firstStartDay) || 1));
  let cycle = Math.max(0, Math.floor((today - first) / 16));
  let startDay = first + cycle * 16;
  if (today > startDay + 5) { cycle++; startDay += 16; }
  const event = FARM_EVENTS[cycle % FARM_EVENTS.length];
  return { ...event, id: `${event.id}-${cycle}`, cycle, startDay, endDay: startDay + 5, phase: today < startDay ? 'announced' : 'open', daysUntil: Math.max(0, startDay - today) };
}
