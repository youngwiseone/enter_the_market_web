import { habit, hearts, buds, motif } from './garden_botany.js?v=161';
import { cultivars } from './garden_growth_art.js?v=161';
// Pixel motifs for the garden's 42px beds. Each row is one pixel high.
// The original crop mask and light/shadow pattern drive every palette.
const leaf = [
  '..00.......',
  '.034000....',
  '05344300...',
  '034233430..',
  '.03222330..',
  '..01222320.',
  '...0011220.',
  '.....001210',
  '.......000.'
];
const ice = [
  '....0......',
  '...050.....',
  '..05430....',
  '..05430....',
  '..043210...',
  '..043210.0.',
  '0.043210040',
  '05043210430',
  '04303204310',
  '.043220210.',
  '.043211210.',
  '..0321110..',
  '...00000...'
];
const bat = [
  '....00000......',
  '..002443200....',
  '.024333333200..',
  '023200002333200',
  '020.02221233210',
  '00.023331222110',
  '...023231111100',
  '..02322021110..',
  '..0200.02110...',
  '..00....010....',
  '.........0.....'
];
const wheat = [
  '....0.....',
  '...050....',
  '...040....',
  '.0.031....',
  '040.20....',
  '054012.00.',
  '.04312040.',
  '0.0012430.',
  '040.0230..',
  '05430120..',
  '.0443012..',
  '..000.02..',
  '...044012.',
  '....04301.',
  '.....00012',
];
const crown = [
  '......0......',
  '0....050....0',
  '050..040..050',
  '0440044400440',
  '.04344144340.',
  '.04441214440.',
  '..033313330..',
  '..055444440..',
  '..000000000..'
];
const wing = [
  '00.............',
  '0500...........',
  '045500.........',
  '.04555000......',
  '.03444555000...',
  '..033344555400.',
  '00.002334445540',
  '055500002344430',
  '.04455550023320',
  '..0033445500210',
  '....00234454010',
  '..0055002344300',
  '...04355002320.',
  '....003445010..',
  '......002340...',
  '........000....'
];
const palettes = {
  uncommon:['#133728','#1d662d','#45a12f','#87d22d','#c7f750','#fffeb3'],
  rare:['#121945','#2241a3','#297ddd','#3cd3fc','#9cffff','#faffff'],
  epic:['#220e39','#4b126d','#8b22ad','#cd44e7','#ff8fc7','#fff1d5'],
  legendary:['#4f230f','#a24618','#e68215','#ffbf19','#ffeb61','#fffdda'],
  mythic:['#101435','#492780','#a533a3','#ff5193','#ffc385','#fff8da']
};
const spectrum=['#ff567a','#ffb24c','#fff177','#6af8ab','#59edff','#7697ff','#ea84fa'];
const petals=['..00..','.0550.','055550','054450','.0550.','..00..'];

export function drawVariant(ctx,source,bottom,grade,id) {
  const colors=palettes[grade];
  const w=source.width, left=(42-w)/2, base=28, y0=base-bottom;
  if (!colors) { ctx.drawImage(source,left,y0); return; }
  const data=source.getContext('2d').getImageData(0,0,w,w).data;
  const solid=(x,y)=> x>=0 && y>=0 && x<w && y<w && data[4*(y*w+x)+3]>120;
  const pixel=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,1,1);};
  const stamp=(rows,x,y,flip=false,pal=colors)=>rows.forEach((line,j)=>{
    for(let i=0;i<line.length;i++) if(line[i]!=='.') pixel(x+(flip?-i:i),y+j,pal[line[i]]);
  });
  const pair=(rows,x,y,pal)=>{stamp(rows,x,y,false,pal);stamp(rows,41-x,y,true,pal);};
  function sparkle(x,y,c) {
    pixel(x,y-2,c);pixel(x,y+2,c);
    pixel(x,y-1,'#fff');pixel(x,y+1,'#fff');
    pixel(x-1,y,c);pixel(x+1,y,c);pixel(x,y,'#fff');
  }
  let top=bottom, minX=w, maxX=0;
  for(let y=0;y<=bottom;y++) for(let x=0;x<w;x++) if(solid(x,y)) {
    top=Math.min(top,y);minX=Math.min(minX,x);maxX=Math.max(maxX,x);
  }
  const head=y0+top, mid=Math.round((head+base)/2);
  const profile=habit[id], accent=cultivars[id];
  const bloom=profile && buds[profile[4]];
  const edge=Math.min(14,Math.max(6,left+minX,40-left-maxX));
  // Rear layers emerge from below the contour, even for the narrow roots.
  if (grade==='uncommon') {
    pair(leaf,Math.max(2,edge-7),mid-3);
    pair(leaf,Math.max(4,edge-5),mid+2);
  } else if (grade==='rare') {
    pair(ice,Math.max(2,edge-8),14);
  } else if (grade==='epic') {
    pair(bat,1,mid-6);
  } else if (grade==='legendary') {
    pair(wheat,Math.max(1,edge-10),12);
  } else if (grade==='mythic') {
    pair(wing,0,mid-9,['#151443','#5a2cb4','#e85bea','#74a6ff','#6affff','#fffbea']);
  }
  for(let y=top;y<=bottom;y++) for(let x=0;x<w;x++) {
    if(!solid(x,y)) continue;
    const i=(y*w+x)*4, r=data[i],g=data[i+1],b=data[i+2];
    const light=(r*3+g*5+b*2)/10;
    const value=light*.6+Math.max(r,g,b)*.4;
    const rim=!solid(x-1,y)||!solid(x+1,y)||!solid(x,y-1)||!solid(x,y+1);
    const X=x+left,Y=y+y0;
    let ink=colors[Math.min(5,Math.floor(value/43))];
    if (grade==='uncommon') {
      // Keep the fruit's natural colour and grow spring leaves and flowers.
      if (g<=r) ink='rgb('+r+','+g+','+b+')';
      else ink=colors[Math.min(5,1+Math.floor(light/49))];
    } else if (grade==='rare') {
      const cut=(X+Math.floor(Y*.65))%10;
      if (cut<2 && light>80) ink=colors[cut?4:5];
      if (rim) ink=light<90?colors[0]:colors[3];
    } else if (grade==='epic') {
      if (rim) ink=colors[0];
      else if ((X+Y*2)%13===0 && light>112) ink=colors[4];
    } else if (grade==='legendary') {
      const shine=(X+Y)%13;
      ink=colors[rim?0:shine<2?5:shine===2?4:Math.min(5,1+Math.floor(light/54))];
    } else if (grade==='mythic') {
      const band=spectrum[Math.floor((X+Y)/3)%spectrum.length];
      ink=rim ? colors[0] : value>126 ? band : value>85 ? '#913ee5' : '#452568';
      if (!rim && ((X*13+Y*7)%31===0 || light>215)) ink='#fff';
    }
    // Tint the original colour clusters without drawing stripes across the fruit.
    if(profile && !rim && grade!=='uncommon' && ink.length===7){
      const mix=grade==='rare'?.33:grade==='epic'?.28:.18;
      const tint=(channel,at)=>Math.round(channel*mix+parseInt(ink.slice(at,at+2),16)*(1-mix));
      ink='rgb('+tint(r,1)+','+tint(g,3)+','+tint(b,5)+')';
    }
    pixel(X,Y,ink);
  }
  if (grade==='uncommon') {
    const flower=['#46301d','#943a29','#f57351','#ffa827','#ffbd12','#fffad3'];
    if(bloom){
      const tones=[colors[0],accent[2],accent[3],accent[4],colors[5],colors[2],colors[4],flower[2],flower[4]];
      motif(bloom,edge,mid,tones,pixel);
      motif(bloom,41-edge,mid+3,tones,pixel);
    }else{
      stamp(petals,edge-3,mid-5,false,flower);
      stamp(petals,38-edge,mid-2,true,flower);
    }
    sparkle(30,Math.max(5,head+1),'#eaff96');
  } else if (grade==='rare') {
    sparkle(15,mid-3,'#75ffff');sparkle(32,9,'#75ffff');
  } else if (grade==='epic') {
    stamp(['..0..','.050.','05430','.030.','..0..'],19,mid-2,false,palettes.legendary);
    sparkle(10,mid+6,'#fa7df6');
  } else if (grade==='legendary') {
    stamp(crown,14,Math.max(0,head-6));
    sparkle(9,9,'#ffde33');sparkle(33,14,'#ffde33');
  } else if (grade==='mythic') {
    stamp(['...444444444...','.4522222222254.','45...........54','.4555555555554.','...444444444...'],13,Math.max(0,head-5));
    sparkle(11,6,'#5fffff');sparkle(31,22,'#ff66b3');sparkle(22,mid,'#f8acff');
  }
  if(profile && ['epic','legendary','mythic'].includes(grade)){
    const side=profile[2]<0?6:35;
    const tones=[colors[0],colors[1],colors[3],accent[4],colors[5],colors[2],colors[4],colors[3],colors[5]];
    motif(hearts[id],side,28,tones,pixel);
    if(grade==='mythic')motif(hearts[id],41-side,28,tones,pixel);
  }
}
