// The eight looks. Each has its own colours, lettering, captions, scene change and background.
// `C` and `T` in kit.js are filled from here when a video loads, so scenes read them and never hard-code a look.
export const STYLES = {
  // Bold flat paper shapes. Everyday science, how things work, body and mind.
  cut: {
    flat: true, font: 'Display', upper: false, size: 84, change: 'wave', grain: 1,
    colors: { ink: '#1b1a2e', paper: '#f7efe0', tomato: '#ef4b35', sky: '#3f7cf4', sun: '#ffbd2e', mint: '#a9dcc3', plum: '#5b3a8c', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#1b1a2e', ocean: '#3f7cf4', deep: '#3f7cf4', land: '#f7efe0', line: '#1b1a2e', relief: 0, text: '#1b1a2e', halo: '#f7efe0' },
  },
  // Documentary map with relief, flights between places and glowing countries. Places, politics, history, trade, travel.
  atlas: {
    font: 'Map', upper: true, size: 96, change: 'fade', grain: 0.6,
    colors: { ink: '#0c1a26', paper: '#fbf6ea', tomato: '#e5432d', sky: '#2f9bd6', sun: '#ffc531', mint: '#63c29b', plum: '#7b5aa6', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#060d15', ocean: '#1b5570', deep: '#0b2a40', land: '#e3d0a4', line: '#8b7448', relief: 0.85, text: '#3a2d16', halo: '#f3e6c6' },
  },
  // Photos, taped paper, typed notes and red marker on a desk. True stories, people, mysteries, money, news.
  dossier: {
    lines: true, font: 'Typed', upper: false, size: 78, change: 'sheet', grain: 1.4,
    colors: { ink: '#231f1c', paper: '#f4ecd8', tomato: '#c8261d', sky: '#3c6382', sun: '#ffd84a', mint: '#8fae8b', plum: '#6b4a5e', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#d9c8a2', ocean: '#cfd6c6', deep: '#b9c4b4', land: '#efe2c0', line: '#6d5b3f', relief: 0.6, text: '#3b2e1e', halo: '#efe2c0' },
  },
  // White lines that draw themselves on a blue plan. Machines, technology, space, buildings, numbers.
  blueprint: {
    lines: true, font: 'Mono', upper: false, size: 68, change: 'scan', grain: 0.5,
    colors: { ink: '#071d49', paper: '#eef6ff', tomato: '#ff7a59', sky: '#7cc4ff', sun: '#ffe066', mint: '#7ef0c5', plum: '#b79cff', skin: '#eef6ff', hair: '#eef6ff' },
    map: { space: '#0b2f73', ocean: '#0f3b8c', deep: '#0b2f73', land: '#1b52b0', line: '#cfe6ff', relief: 0.25, text: '#eef6ff', halo: '#0b2f73' },
  },
  // Chalk on a school board. Lessons, maths, study tips, how-to, history of ideas.
  chalk: {
    lines: true, font: 'Marker', upper: false, size: 82, change: 'erase', grain: 1.3,
    colors: { ink: '#16281f', paper: '#f3f1e4', tomato: '#ff8f7d', sky: '#8fd0f2', sun: '#ffe27a', mint: '#a5e3a8', plum: '#d3b0f0', skin: '#f3f1e4', hair: '#f3f1e4' },
    map: { space: '#1c3329', ocean: '#234236', deep: '#1c3329', land: '#3c6150', line: '#f3f1e4', relief: 0, text: '#f3f1e4', halo: '#1c3329' },
  },
  // Glowing lines in the dark. AI, apps, the internet, gaming, crypto, the future.
  neon: {
    lines: true, font: 'Map', upper: true, size: 92, change: 'glitch', grain: 0.5,
    colors: { ink: '#0c0718', paper: '#f4f0ff', tomato: '#ff3d81', sky: '#22d3ff', sun: '#ffe14a', mint: '#3dffa8', plum: '#a45cff', skin: '#f4f0ff', hair: '#a45cff' },
    map: { space: '#0c0718', ocean: '#140c2b', deep: '#0c0718', land: '#2b1a57', line: '#22d3ff', relief: 0, text: '#f4f0ff', halo: '#0c0718' },
  },
  // Thick ink outlines and printed dots. Sport, jokes, myths, surprising stories, everyday mistakes.
  comic: {
    flat: true, font: 'Display', upper: true, size: 80, change: 'burst', grain: 0.8,
    colors: { ink: '#15131a', paper: '#fffdf5', tomato: '#e8312a', sky: '#2a9df4', sun: '#ffd21f', mint: '#5fd08a', plum: '#7a3fc4', skin: '#d99a6c', hair: '#15131a' },
    map: { space: '#2a9df4', ocean: '#7cc8ff', deep: '#7cc8ff', land: '#fff3c4', line: '#15131a', relief: 0, text: '#15131a', halo: '#fffdf5' },
  },
  // Printed poster with warm stripes. Food, music, films, brands, nostalgia, culture.
  retro: {
    flat: true, font: 'Display', upper: false, size: 82, change: 'stripes', grain: 1.6,
    colors: { ink: '#3a2018', paper: '#f7e8c8', tomato: '#d9482b', sky: '#2f8f8b', sun: '#f2a63b', mint: '#9dbf8a', plum: '#7d3b4f', skin: '#c98158', hair: '#3a2018' },
    map: { space: '#2f8f8b', ocean: '#5fb0a6', deep: '#5fb0a6', land: '#f7e8c8', line: '#3a2018', relief: 0, text: '#3a2018', halo: '#f7e8c8' },
  },
};
