import { buildTradingNotebook, setNotebookPin } from '../state/trading_notebook.js';

const money = value => `$${Number(value || 0).toFixed(2)}`;

export function createTradingNotebookUI({ state, host, getCellInsight, saveState }) {
  if (!host) return { render() {} };
  const panel = document.createElement('details');
  panel.className = 'trading-notebook';
  panel.id = 'trading-notebook';
  const summary = document.createElement('summary');
  summary.textContent = 'Trading notebook';
  const content = document.createElement('div');
  content.style.padding = '8px';
  panel.append(summary, content);
  host.append(panel);
  function line(text) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    content.append(paragraph);
    return paragraph;
  }
  function render() {
    const model = buildTradingNotebook(state, getCellInsight);
    content.replaceChildren();
    const label = document.createElement('label');
    label.textContent = 'Pin a crop or recipe: ';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Pin a crop or recipe');
    for (const option of [{ value: '', label: 'Nothing pinned' }, ...model.choices]) {
      const node = document.createElement('option');
      node.value = option.value;
      node.textContent = option.label;
      select.append(node);
    }
    select.value = model.pinned?.value || '';
    select.addEventListener('change', () => { setNotebookPin(state, select.value); saveState(); render(); });
    label.append(select);
    content.append(label);
    if (model.pinned) line(`Watching: ${model.pinned.label}`);
    if (model.recipeIngredients.length) line(`One meal needs: ${model.recipeIngredients.map(row => `${row.name} ×1 (${row.ready} ready here)`).join(' · ')}`);
    const total = model.total;
    line(`Farm ${model.farmId}: ${total.count} ready crops and meals · Sale proceeds now ${money(total.saleValue)}`);
    line(`Recorded seed costs ${money(total.seedCost)} · Treatments ${money(total.treatmentCost)} · ${total.unknownCount ? 'Profit against recorded costs' : 'Profit now'} ${money(total.profit)}`);
    if (total.unknownCount) line(`${total.unknownCount} items have incomplete historical costs. Actual profit may be lower.`);
    if (model.pinned) {
      const watched = model.ready.filter(row => row.itemId === model.pinned.itemId);
      if (watched.length) {
        const proceeds = watched.reduce((sum, row) => sum + row.saleValue, 0);
        const costs = watched.reduce((sum, row) => sum + row.cost, 0);
        line(`${model.pinned.label}: ${watched.length} ready · Proceeds ${money(proceeds)} · Recorded costs ${money(costs)} · ${watched.some(row => row.historicalCostUnknown) ? 'Profit against recorded costs' : 'Profit'} ${money(proceeds - costs)}`);
      }
    }
    line('Quotes follow today’s market; selling a batch can move prices. No future price is guaranteed.');
    if (model.reservations.length) {
      line(`Keep for ${model.request?.title || 'your accepted request'} (day ${model.request?.deadlineDay ?? model.request?.deadline}):`);
      model.reservations.forEach(row => line(`${row.name}: ${row.quantity}${row.commonOnly ? ' common only' : ''}${row.ingredient ? ' ingredients if cooking the remaining meals' : ''}`));
      line('Reservation reminders do not prevent sales. Finished meals can replace their ingredients.');
    } else line('No accepted request needs ingredients.');
    const table = document.createElement('table');
    table.style.width = '100%';
    const caption = document.createElement('caption');
    caption.textContent = 'Recent observed prices (up to seven days)';
    table.append(caption);
    const heading = document.createElement('tr');
    for (const text of ['Crop', 'Now', 'History']) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = text; heading.append(th); }
    table.append(heading);
    const ordered = [...model.crops].sort((a, b) => Number(b.value === model.pinned?.value) - Number(a.value === model.pinned?.value));
    ordered.forEach(crop => {
      const row = document.createElement('tr');
      for (const text of [crop.label, crop.currentPrice == null ? '—' : money(crop.currentPrice),
        crop.recent.map(point => `D${point.day}: ${money(point.price)}`).join(' · ') || 'No observations yet']) {
        const td = document.createElement('td'); td.textContent = text; td.style.overflowWrap = 'anywhere'; row.append(td);
      }
      table.append(row);
    });
    content.append(table);
  }
  return { render, element: panel };
}
