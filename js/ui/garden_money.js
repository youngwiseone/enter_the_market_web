// A display unit only. Quotes, settlement and saves keep their native precision.
const gold = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const goldAmount = value => gold.format(value * 1000);
export const gardenMoney = value => goldAmount(value) + ' G';
