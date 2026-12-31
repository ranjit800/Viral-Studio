// The nine looks. Each has its own colours, lettering, captions, scene change and background.
// `C` and `T` in kit.js are filled from here when a video loads, so scenes read them and never hard-code a look.
export const STYLES = {
  // Bold flat paper shapes. Everyday science, how things work, body and mind.
  cut: {
    flat: true, font: 'Display', upper: false, size: 84, change: 'wave', grain: 1,
    colors: { ink: '#1b1a2e', paper: '#f7efe0', tomato: '#ef4b35', sky: '#3f7cf4', sun: '#ffbd2e', mint: '#a9dcc3', plum: '#5b3a8c', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#1b1a2e', ocean: '#3f7cf4', deep: '#3f7cf4', land: '#f7efe0', line: '#1b1a2e', relief: 0, text: '#1b1a2e', halo: '#f7efe0' },
    surface: '#3f7cf4',
    tones: {
      bright: {},
      garden: { colors: { ink: '#14302b', paper: '#fdf6e3', tomato: '#e2643f', sky: '#2e8f86', sun: '#f4c04d', mint: '#cfe3b4', plum: '#7a4b6d' }, surface: '#2e8f86', map: { space: '#14302b', ocean: '#2e8f86', deep: '#2e8f86', land: '#fdf6e3', line: '#14302b', text: '#14302b', halo: '#fdf6e3' } },
      dusk: { colors: { ink: '#231942', paper: '#fff1e6', tomato: '#f25f5c', sky: '#5e60ce', sun: '#ffd166', mint: '#9bd1e5', plum: '#9d4edd' }, surface: '#5e60ce', map: { space: '#231942', ocean: '#5e60ce', deep: '#5e60ce', land: '#fff1e6', line: '#231942', text: '#231942', halo: '#fff1e6' } },
    },
  },
  // Documentary map with relief, flights between places and glowing countries. Places, politics, history, trade, travel.
  atlas: {
    font: 'Map', upper: true, size: 96, change: 'fade', grain: 0.6,
    colors: { ink: '#0c1a26', paper: '#fbf6ea', tomato: '#e5432d', sky: '#2f9bd6', sun: '#ffc531', mint: '#63c29b', plum: '#7b5aa6', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#060d15', ocean: '#1b5570', deep: '#0b2a40', land: '#e3d0a4', line: '#8b7448', relief: 0.85, text: '#3a2d16', halo: '#f3e6c6' },
    surface: '#1a4258',
    tones: {
      day: {},
      night: { surface: '#1b2440', colors: { tomato: '#ff5a3c', sun: '#ffd23f', ink: '#0a0f1e' }, map: { space: '#04060e', ocean: '#111c33', deep: '#0a1122', land: '#3a4766', line: '#8fa3cf', relief: 0.7, text: '#ffffff', halo: '#0a1122' } },
      vintage: { surface: '#8a6a43', colors: { tomato: '#a8321f', sun: '#d99a2b', ink: '#2c1d10', paper: '#fbf1d9', sky: '#3f6f78' }, map: { space: '#5b4026', ocean: '#b9c3ae', deep: '#a3b09c', land: '#efddb2', line: '#6a4c2c', relief: 0.75, text: '#3a2714', halo: '#f5e8c8' } },
    },
  },
  // Photos, taped paper, typed notes and red marker on a desk. True stories, people, mysteries, money, news.
  dossier: {
    lines: true, font: 'Typed', upper: false, size: 78, change: 'sheet', grain: 1.4,
    colors: { ink: '#231f1c', paper: '#f4ecd8', tomato: '#c8261d', sky: '#3c6382', sun: '#ffd84a', mint: '#8fae8b', plum: '#6b4a5e', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#d9c8a2', ocean: '#cfd6c6', deep: '#b9c4b4', land: '#efe2c0', line: '#6d5b3f', relief: 0.6, text: '#3b2e1e', halo: '#efe2c0' },
    surface: '#b98f5e',
    tones: {
      cork: {},
      steel: { surface: '#5d6b73', colors: { tomato: '#d4351c', sun: '#ffdd57', ink: '#1a1f24', paper: '#f3f2ec' } },
      felt: { surface: '#2f5d4a', colors: { tomato: '#c0341d', sun: '#f5cf5b', ink: '#1d211c', paper: '#f7f0dc' } },
    },
  },
  // White lines that draw themselves on a blue plan. Machines, technology, space, buildings, numbers.
  blueprint: {
    lines: true, font: 'Mono', upper: false, size: 68, change: 'scan', grain: 0.5,
    colors: { ink: '#071d49', paper: '#eef6ff', tomato: '#ff7a59', sky: '#7cc4ff', sun: '#ffe066', mint: '#7ef0c5', plum: '#b79cff', skin: '#eef6ff', hair: '#eef6ff' },
    map: { space: '#0b2f73', ocean: '#0f3b8c', deep: '#0b2f73', land: '#1b52b0', line: '#cfe6ff', relief: 0.25, text: '#eef6ff', halo: '#0b2f73' },
    surface: '#0f3b8c',
    tones: {
      blue: {},
      chalk: { surface: '#1f2a27', colors: { ink: '#111715', paper: '#f4f1e6', tomato: '#ff8a70', sky: '#9ad1ff', sun: '#ffe27a', mint: '#a6f0c6' }, map: { space: '#141b19', ocean: '#1f2a27', deep: '#1a2320', land: '#33443f', line: '#e6e3d6', text: '#f4f1e6', halo: '#1a2320' } },
      paper: { surface: '#f1ede2', colors: { ink: '#fffdf6', paper: '#1c3f94', tomato: '#d8412a', sky: '#2f7fd1', sun: '#b5480f', mint: '#1f8a66', plum: '#6a3fb0' }, map: { space: '#f1ede2', ocean: '#e3e6e6', deep: '#d6dcdf', land: '#fffdf6', line: '#1c3f94', text: '#1c3f94', halo: '#fffdf6' } },
    },
  },
  // Chalk on a school board. Lessons, maths, study tips, how-to, history of ideas.
  chalk: {
    lines: true, font: 'Marker', upper: false, size: 82, change: 'erase', grain: 1.3,
    colors: { ink: '#16281f', paper: '#f3f1e4', tomato: '#ff8f7d', sky: '#8fd0f2', sun: '#ffe27a', mint: '#a5e3a8', plum: '#d3b0f0', skin: '#f3f1e4', hair: '#f3f1e4' },
    map: { space: '#1c3329', ocean: '#234236', deep: '#1c3329', land: '#3c6150', line: '#f3f1e4', relief: 0, text: '#f3f1e4', halo: '#1c3329' },
    surface: '#20392e',
    tones: {
      green: {},
      black: { surface: '#23262a', colors: { ink: '#141619', paper: '#f5f3ea', tomato: '#ff9a86', sky: '#a3cdf5', mint: '#b4e3a0' }, map: { space: '#191b1f', ocean: '#23262a', deep: '#1c1f22', land: '#474d55', line: '#f5f3ea', text: '#f5f3ea', halo: '#191b1f' } },
      blue: { surface: '#1f3350', colors: { ink: '#121f33', paper: '#f2f3ec', tomato: '#ff9c8a', sky: '#93e0ea', mint: '#aee6b0' }, map: { space: '#182942', ocean: '#1f3350', deep: '#182942', land: '#3d5880', line: '#f2f3ec', text: '#f2f3ec', halo: '#182942' } },
    },
  },
  // Glowing lines in the dark. AI, apps, the internet, gaming, crypto, the future.
  neon: {
    lines: true, font: 'Map', upper: true, size: 92, change: 'glitch', grain: 0.5,
    colors: { ink: '#0c0718', paper: '#f4f0ff', tomato: '#ff3d81', sky: '#22d3ff', sun: '#ffe14a', mint: '#3dffa8', plum: '#a45cff', skin: '#f4f0ff', hair: '#a45cff' },
    map: { space: '#0c0718', ocean: '#140c2b', deep: '#0c0718', land: '#2b1a57', line: '#22d3ff', relief: 0, text: '#f4f0ff', halo: '#0c0718' },
    surface: '#0c0718',
    tones: {
      violet: {},
      acid: { surface: '#06120e', colors: { ink: '#06120e', paper: '#effff4', tomato: '#ff5e3a', sky: '#38ff9c', sun: '#e6ff3d', mint: '#3df0ff', plum: '#1fae7a' }, map: { space: '#06120e', ocean: '#0a1f18', deep: '#06120e', land: '#14513c', line: '#38ff9c', text: '#effff4', halo: '#06120e' } },
      ember: { surface: '#150809', colors: { ink: '#150809', paper: '#fff3ea', tomato: '#ff4a3d', sky: '#ff9d2e', sun: '#ffe45c', mint: '#5cf2d6', plum: '#d13a7c' }, map: { space: '#150809', ocean: '#260f12', deep: '#150809', land: '#5a2024', line: '#ff9d2e', text: '#fff3ea', halo: '#150809' } },
    },
  },
  // Thick ink outlines and printed dots. Sport, jokes, myths, surprising stories, everyday mistakes.
  comic: {
    flat: true, font: 'Display', upper: true, size: 80, change: 'burst', grain: 0.8,
    colors: { ink: '#15131a', paper: '#fffdf5', tomato: '#e8312a', sky: '#2a9df4', sun: '#ffd21f', mint: '#5fd08a', plum: '#7a3fc4', skin: '#d99a6c', hair: '#15131a' },
    map: { space: '#2a9df4', ocean: '#7cc8ff', deep: '#7cc8ff', land: '#fff3c4', line: '#15131a', relief: 0, text: '#15131a', halo: '#fffdf5' },
    surface: '#ffd21f',
    tones: {
      sunny: {},
      hero: { surface: '#6cc4ff', colors: { tomato: '#e5202b', sky: '#1f6fe0', sun: '#ffd84a', plum: '#5b36b8' }, map: { space: '#1f6fe0', ocean: '#6cc4ff', deep: '#6cc4ff' } },
      candy: { surface: '#ffa3c4', colors: { tomato: '#d81e63', sky: '#22a7b8', sun: '#ffe14d', mint: '#7fdcb0', plum: '#6a35b0' }, map: { space: '#22a7b8', ocean: '#8fe0e6', deep: '#8fe0e6', land: '#fff0d8' } },
    },
  },
  // A clean photo studio with quick cuts. Products, made for studio3d.js.
  studio: {
    flat: true, font: 'Display', upper: false, size: 60, change: 'cut', grain: 0.25,
    colors: { ink: '#2a1206', paper: '#ffffff', tomato: '#ff4b2e', sky: '#ff9d2e', sun: '#ffe27a', mint: '#c9f0dd', plum: '#7a3b86', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#ffe3bd', ocean: '#ffc168', deep: '#ffc168', land: '#fffaf2', line: '#2a1206', relief: 0, text: '#2a1206', halo: '#fffaf2' },
    surface: '#ffa63d',
    tones: {
      sunlit: {},
      fresh: { surface: '#7cc9c0', colors: { ink: '#06282b', tomato: '#ff6a4d', sky: '#2f9e97', sun: '#fff0a3', plum: '#3d5a9b' }, map: { space: '#d8f1ee', ocean: '#7cc9c0', deep: '#7cc9c0' } },
      night: { surface: '#1c1a24', colors: { ink: '#0d0c12', tomato: '#ff5a4d', sky: '#4a4560', sun: '#f3cf8a', plum: '#8f6fd6' }, map: { space: '#0d0c12', ocean: '#1c1a24', deep: '#1c1a24', land: '#4a4560', text: '#ffffff', halo: '#0d0c12' } },
    },
  },
  // A small world in 3D, where people act and machines are cut open. How things work, made for world3d.js.
  world: {
    flat: true, font: 'Display', upper: false, size: 78, change: 'cut', grain: 0,
    colors: { ink: '#14161c', paper: '#ffffff', tomato: '#ff5a3c', sky: '#2f8fe0', sun: '#ffd23f', mint: '#59c98f', plum: '#7b5bd6', skin: '#b97a50', hair: '#231815' },
    map: { space: '#2f7fd0', ocean: '#6cb8ee', deep: '#6cb8ee', land: '#dfe9d2', line: '#14161c', relief: 0, text: '#14161c', halo: '#ffffff' },
    surface: '#cfe6f2',
    tones: {
      day: {},
      golden: { surface: '#ffd9b0', colors: { tomato: '#e8452c', sky: '#4a6fd0', sun: '#ffb52e', mint: '#7fc28a' }, map: { space: '#4a4f96', ocean: '#e8b58a', deep: '#e8b58a' } },
      moon: { surface: '#1d2b52', colors: { tomato: '#ff6a55', sky: '#5aa9ff', sun: '#ffe07a', mint: '#6fe0c0' }, map: { space: '#0a1230', ocean: '#1d2b52', deep: '#1d2b52', land: '#3a4a78', text: '#ffffff', halo: '#0a1230' } },
    },
  },
  // Printed poster with warm stripes. Food, music, films, brands, nostalgia, culture.
  retro: {
    flat: true, font: 'Display', upper: false, size: 82, change: 'stripes', grain: 1.6,
    colors: { ink: '#3a2018', paper: '#f7e8c8', tomato: '#d9482b', sky: '#2f8f8b', sun: '#f2a63b', mint: '#9dbf8a', plum: '#7d3b4f', skin: '#c98158', hair: '#3a2018' },
    map: { space: '#2f8f8b', ocean: '#5fb0a6', deep: '#5fb0a6', land: '#f7e8c8', line: '#3a2018', relief: 0, text: '#3a2018', halo: '#f7e8c8' },
    surface: '#f7e8c8',
    tones: {
      cream: {},
      teal: { surface: '#bfd8c8', colors: { ink: '#1f3236', paper: '#fbf0d6', tomato: '#e0603a', sky: '#2a7f8a', sun: '#efb03f', mint: '#8fc0a4', plum: '#6b4163' }, map: { space: '#2a7f8a', ocean: '#6fb5b0', deep: '#6fb5b0', land: '#fbf0d6', line: '#1f3236', text: '#1f3236', halo: '#fbf0d6' } },
      mustard: { surface: '#eec265', colors: { ink: '#33231a', paper: '#fbeccb', tomato: '#c43f28', sky: '#3f7f78', sun: '#e8892f', mint: '#a7b56c', plum: '#7a3542' }, map: { space: '#3f7f78', ocean: '#79aa98', deep: '#79aa98', land: '#fbeccb', line: '#33231a', text: '#33231a', halo: '#fbeccb' } },
    },
  },
};
