import { patch } from '../sim/garden_board.js';
import { withNewCropIdentity } from './crop_identity.js';

export function openPlots(farm, indices) {
  if (!farm?.gridUnlocked) return;
  for (const i of indices) {
    farm.gridUnlocked[i] = true;
    farm.gridMiningHits[i] = 0;
  }
}

export function gardenProgress(state) {
  const garden = state.player.garden;
  if (!garden || !state.farms?.[1]) return;
  if (state.player.cash >= 10 && !garden.expanded) {
    openPlots(state.farms[1], patch);
    garden.expanded = true;
  }
  if (state.player.cash >= 1000 && !state.secondFarmPurchased && state.farms[2]) {
    state.secondFarmPurchased = true;
    openPlots(state.farms[2], patch);
  }
}

export function recordGardenSale(state, cell) {
  const garden = state.player.garden;
  if (!garden || (garden.enabled === false && !garden.firstSale)) return;
  garden.best = Math.max(garden.best || 0, Math.round(cell.sellNow * 1000));
  if (garden.firstSale && cell.itemId === 4) {
    delete garden.firstSale;
    // Older saves keep their tomato/potato flags. New seeds come from levels.
    const farm = state.farms[1];
    const spots = [23,25,24,17,31,16,18,30,32].filter(i => !farm.gridItems[i]).slice(0, 2);
    openPlots(farm, spots);
    // A one-time teaching pair, never awarded to a returning player.
    if (spots.length === 2) {
      garden.lesson = true;
      for (const i of spots) {
        farm.gridItems[i] = 4;
        farm.gridRarity[i] = 'common';
        farm.gridPurchasePrice[i] = 0;
        farm.gridPlantedDay[i] = state.player.day;
        farm.gridWateredCount[i] = (cell.item?.growDays || 6) + 1;
        farm.gridPlacedMeta[i] = withNewCropIdentity({ fromBea: true });
      }
    }
  }
  gardenProgress(state);
}
