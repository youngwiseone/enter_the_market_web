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

// Direct bags keep their original purchase price. A merge carries only the
// bag costs and their share of the final crop, independent of lantern rules.
function dipPart(farm,index){
  const meta=farm.gridPlacedMeta?.[index];
  if(meta?.luckyDip)return {bags:1,share:1,cost:farm.gridPurchasePrice[index]};
  return meta?.dipPart;
}

export function mergedDipPart(farm,left,right){
  const a=dipPart(farm,left),b=dipPart(farm,right);
  if(!a && !b)return;
  // Equal-grade twins each contribute half, even after several merges.
  return {
    bags:(a?.bags ?? 0)+(b?.bags ?? 0),
    share:((a?.share ?? 0)+(b?.share ?? 0))/2,
    cost:(a?.cost ?? 0)+(b?.cost ?? 0)
  };
}

// Called once at settlement, before the sale, delivery or raid clears the
// live crop. These are subtotals, never additional sales or cash awards.
export function settleDip(state,farm,index,payout,stolen=false){
  const part=dipPart(farm,index);
  if(!part)return;
  const book=ensureSalesLedger(state).dip ??= {settled:0,returned:0};
  const received=payout*part.share;
  book.settled+=part.bags;
  book.returned+=received;
  const net=received-part.cost;
  const side=net>=.0005?'wins':net<=-.0005?'losses':null;
  book.streak=side ? (side===book.side?book.streak:0)+1 : 0;
  book.side=side;
  if(side)book[side]=Math.max(book[side]||0,book.streak);
  if(Math.abs(net)<.0005)return; // Break-even to the nearest displayed G.
  if(net>(book.win?.net ?? 0) || net<(book.loss?.net ?? 0)){
    book[net>0?'win':'loss']={
      net,itemId:farm.gridItems[index],grade:farm.gridRarity[index],stolen
    };
  }
}

export function dipSummary(state){
  const {player}=state;
  const dip=player.garden?.dip;
  if(!dip?.count)return null;
  const book=player.salesLedger?.dip;
  const farm=state.farms?.[1] ?? state;
  const pending=(farm.gridItems || []).reduce((n,id,i)=>n+(id ? dipPart(farm,i)?.bags ?? 0 : 0),0);
  // Older saves identify unmerged prizes still in the soil, but have no
  // source information for earlier sales. Never guess from the opening quote.
  const settled=book?.settled ?? 0;
  const missing=Math.max(0,dip.count-pending-settled);
  const returned=book?.returned ?? 0;
  return {bags:dip.count,spent:dip.spent,returned,pending,settled,missing,
    net:missing?null:returned-dip.spent,win:book?.win,loss:book?.loss};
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
