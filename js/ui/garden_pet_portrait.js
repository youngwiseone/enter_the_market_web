// Ink plates for the phosphor monitor. Draw in a 128-unit square.
export function drawCompanion(canvas,kind,stage,tick,pose,wear={}){
  const showGifts=!wear.suit || wear.suit==='defaultSuit';
  const pup=kind==='dog', pat=pose==='pat', eating=pose==='eat';
  const green='#75ff69',black='#000';
  const c=canvas.getContext('2d');
  c.save();
  c.scale(canvas.width/128,canvas.height/128);
  c.fillStyle=black;c.fillRect(0,0,128,128);
  c.translate(0,eating && tick%4<2?4:tick%12<3?1:0);
  c.lineJoin='round';c.lineCap='round';
  function ink(d,fill=green,line=null,width=1.6){
    const path=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path);}
  }
  function both(draw){
    c.save();draw();c.translate(128,0);c.scale(-1,1);draw();c.restore();
  }
  ink('M21 132Q24 98 44 89H84Q106 98 107 132',black,green,2);
  both(()=>{
    ink('M31 133Q32 114 44 104L39 120L48 113L46 132');
    ink(pup?'M21 63Q0 24 14 6Q30 2 52 38L44 56Z':'M20 62L15 8Q16 3 24 9L54 36Z',green,green);
    ink(pup?'M22 51Q9 26 17 12Q29 15 43 40L34 36L38 44Z':'M22 48L20 13L44 36L33 31L36 37Z',black);
    ink('M24 39L24 24L30 33L26 31L30 38Z');
  });
  ink('M17 70Q15 42 43 33L38 29L56 30L52 24L69 29L79 26L77 31Q111 37 111 71L116 80L109 78L114 88L103 86Q92 104 64 106Q37 105 25 86L14 88L20 79L12 81Z',green,green);
  if(pup){
    both(()=>{
      ink('M21 70Q19 38 59 34L51 45L59 42L53 56Q52 73 39 76L28 74L31 81Z',black);
      ink('M29 56Q33 45 47 48L39 50L42 51Z');
    });
  }else{
    ink('M65 32Q101 32 107 65L98 78L84 71L75 58L78 58Z',black);
    ink('M21 60Q25 41 47 36L38 48L51 42L44 51L55 44L50 57Z M53 34L62 50L62 34Z',black);
    ink('M74 37L86 54L82 40L95 51Q88 40 74 37');
  }
  both(()=>{
    c.save();c.translate(42,67);
    if(pat||eating||tick%35===30){
      ink('M-14 3Q0 -13 14 3L10 6Q0 -4 -10 6Z',black,green,2);
    }else{
      ink('M-14 -7L-18 -12L-10 -10Q10 -18 12 2Q7 15 -6 11Q-15 8 -14 -7Z',black,green,1.8);
      ink('M-10 1Q-6 13 6 5Q1 14 -7 8Z M-8 -6Q-2 -12 0 -5Q-1 2 -8 -1Z M5 0L7 -2L9 1L7 3Z');
    }
    c.restore();
    for(let i=0;i<5;i++)ink('M'+(26+i*3)+' 79l-3 5',null,black,1);
    if(!pup)ink('M39 81L4 75M36 85L3 89M40 88L11 101',null,green,1.5);
    ink('M48 88Q55 94 64 84',null,black,2);
  });
  ink(pup?'M54 79Q55 74 64 75Q77 74 73 81Q63 93 54 79':'M58 79Q64 77 70 79L64 85Z',black);
  if(pup)ink('M58 78L65 77L59 80');
  if(pup||pat)ink('M55 90Q63 89 64 85L73 90Q71 103 64 101Q57 103 55 90Z M64 90v5',green,black,2);
  if(showGifts && stage>=2)ink('M30 99Q64 115 98 99L94 112L63 122L34 111Z M39 106L61 115L52 108',black,green,2);
  if(showGifts && stage>=3)ink('M54 118a10 10 0 1 0 20 0a10 10 0 1 0 -20 0',green,black,2);
  if(showGifts && stage>=3)ink('M56 117H72M64 117V126',null,black,2);
  if(stage>=5 && (!wear.hat || wear.hat==='defaultHat'))ink('M48 24L42 7L56 15L64 2L72 15L86 7L80 24Z M50 20H78',black,green,2);
  if(wear.hat==='straw')ink('M33 26Q36 1 63 3Q95 1 97 26L116 29Q64 41 11 29Z M34 19Q64 26 96 19M33 24Q62 31 97 24',black,green,2);
  if(wear.hat==='bow')ink('M64 18Q32 -6 39 28L57 25Q64 32 71 25L89 28Q96 -6 64 18M57 15V25M71 15V25',black,green,2);
  if(wear.hat==='sailor')ink('M35 23Q21 1 64 2Q107 1 93 23L81 31H47Z M35 23H93M64 6V19M57 13Q64 24 71 13',black,green,2);
  if(wear.hat==='mage')ink('M20 29L38 23L57 1L85 6L74 10L90 23L108 29Q62 39 20 29M38 23H90M56 12L64 20M64 12L56 20',black,green,2);
  if(wear.suit==='jeans')ink('M36 103L47 106V114H81V106L92 103V131H36Z M53 119H75L71 127H57Z',black,green,2);
  if(wear.suit==='navy')ink('M31 97L64 112L97 97L86 123L69 116L75 130H52L59 116L42 123Z',black,green,2);
  if(wear.suit==='frog')ink('M30 126Q22 90 47 106Q64 112 81 106Q106 90 98 126Z M40 109V115M88 109V115M55 117Q64 124 73 117',black,green,3);
  if(wear.suit==='cloak')ink('M12 130L30 99L64 115L98 99L116 130Z M64 108L71 116L64 125L57 116Z',black,green,2);
  if(pat)ink('M117 55C113 48 119 45 121 50C124 44 130 48 126 54L121 60Z');
  if(eating)ink('M19 106H109L98 126H30Z M24 112H104',black,green,3);
  c.restore();
}
