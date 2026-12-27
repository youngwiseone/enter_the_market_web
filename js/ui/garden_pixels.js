// Shared 16px sprites for the field, cut-ins and exported record.
const inks = {
  k: '#17152b', w: '#fffde1', r: '#f25169', R: '#ba254d', p: '#ff989a',
  y: '#ffda43', o: '#ed8437', O: '#aa4628', v: '#675282', V: '#393250'
};
const sprites = [
  [
    '.......kk.......',
    '......kryk......',
    'kk.....kk.....kk',
    'kyk...kwyk...kyk',
    'kyyk.kwwyyk.kyyk',
    'koyykwyyyyykyyok',
    '.kyyyyyyyyyyyyk.',
    '.kooyyyppyyyook.',
    '.kyyyykrrkyyyyk.',
    '..koyykrRkyyok..',
    '..kyyyykkyyyyk..',
    '..kkkkkkkkkkkk..',
    '..kwwyyyyyyyok..',
    '..koooooooooOk..',
    '...kkkkkkkkkk...'
  ],[
    '......kk..kk....',
    '....kkVVkkVk....',
    '...kVVVVVVVk....',
    '..kvvvVVVkkk....',
    '..kVwVwVVVVk....',
    '.koyyVVVVVVk....',
    'koookVVVVVVVk...',
    '.kkkVVVvvVVVkk..',
    '...kVVvVVvVVVkk.',
    '...kVVVVVVVVVVVk',
    '....kVVVVVVkkkk.',
    '.....kkkkkk.....',
    '......ko.ko.....',
    '.....kk..kk.....'
  ],[
    '......kkkk......',
    '....kkwwyk...w..',
    '...kwwwyk...wyw.',
    '..kwwwyk.....w..',
    '..kwwyyk..y.....',
    '.kwwyyyk........',
    '.kwyyyyyk.....w.',
    '.kwyyyyyokk..wyw',
    '.kyyyyyyyookkkw.',
    '.koyyyyyyyyyyyk.',
    '..koyyyyyyyyok..',
    '..kooyyyyyyook..',
    '...kkooyyoook...',
    '.....kkoookk....',
    '.......kkk......'
  ],[
    '................',
    '..kkkk....kkkk..',
    '.kppppk..kppppk.',
    'kpwwpppkkppppprk',
    'kpwpppppppppprrk',
    'kppppppppppprrrk',
    'krppppppppprrrRk',
    '.krppppppprrrRk.',
    '..krppppprrrRk..',
    '...krrpprrrRk...',
    '....krrrrrRk....',
    '.....krrrRk.....',
    '......krRk......',
    '.......kk.......'
  ]
];

export const [crownIcon,crowIcon,moonIcon,heartIcon] = sprites.map(rows => {
  const paths = {};
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (inks[ch]) paths[ch] = (paths[ch] || '') + 'M' + x + ' ' + y + 'h1v1h-1z';
  }));
  const art = Object.entries(paths).map(([ch, d]) => '<path fill="' + inks[ch] + '" d="' + d + '"/>').join('');
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' + art + '</svg>');
});
