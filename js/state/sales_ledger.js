// One running total per item, in unrounded save units. The ledger lives on
// the player so the existing save, settlement journal and reset all include it.
const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;

function add(rows,key,quantity,amount){
  const row = rows[key] ??= {sold:0,earned:0};
  row.sold += quantity;
  row.earned += amount;
}

function importReceipts(state){
  const rows = {};
  const receipts = [...(state.daySummaryHistory || []), {
    itemsSold:state.daySalesCount, salesTotal:state.daySalesTotal, topSale:state.dayTopSale
  }];
  let recorded = 0;
  for(const receipt of receipts){
    const sold = count(receipt?.itemsSold);
    if(!sold || !Number.isFinite(receipt.salesTotal) || receipt.salesTotal < 0)continue;
    // When the top sale covers the whole day we also know the item.
    const top = receipt.topSale;
    const item = top?.quantity === sold && top.value === receipt.salesTotal
      ? state.items?.find(it=>it.name === top.itemName) : null;
    add(rows,item ? 'item:'+item.id : 'earlier',sold,receipt.salesTotal);
    recorded += sold;
  }

  const g = state.player.garden;
  const sea = g?.fishing;
  // A catch and a merge each allocate one serial. Each merge reduces the
  // number available to sell by one. Baited nets are not catches.
  const caught = count(sea?.log?.total);
  const merges = count(sea?.serial) - caught;
  const held = sea?.nets?.filter(n=>n?.id).length || 0;
  const fishSold = merges >= 0 ? Math.max(0,caught-merges-held) : 0;
  const missing = {
    oldMarket:Math.max(0,count(state.totalItemsSold)-recorded),
    oldOrders:count(g?.deliveries),
    oldFish:fishSold
  };
  for(const [key,sold] of Object.entries(missing)){
    if(sold)rows[key]={sold,earned:null};
  }
  return {rows,unknownFish:!!sea && (!sea.log || merges < 0 || caught-merges < held)};
}

export function ensureSalesLedger(state){
  return state.player.salesLedger ??= importReceipts(state);
}

export function recordLedgerSale(state,key,amount,quantity=1){
  if(!count(quantity) || !Number.isFinite(amount) || amount<0)return;
  add(ensureSalesLedger(state).rows,key,quantity,amount);
}

export function salesSummary(player){
  const ledger=player.salesLedger;
  const rows=Object.entries(ledger?.rows || {}).map(([key,row])=>({key,...row}));
  rows.sort((a,b)=>(b.earned??-1)-(a.earned??-1) || b.sold-a.sold);
  return {
    rows,
    sold:rows.reduce((sum,r)=>sum+r.sold,0),
    earned:rows.reduce((sum,r)=>sum+(r.earned??0),0),
    incomplete:!!ledger?.unknownFish || rows.some(r=>r.earned==null),
    unknownFish:!!ledger?.unknownFish
  };
}
