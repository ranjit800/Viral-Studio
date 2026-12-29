// The four looks. Each has its own colours, lettering, captions, scene change and background.
// `C` and `T` in kit.js are filled from here when a video loads, so scenes read them and never hard-code a look.
export const STYLES = {
  // Bold flat paper shapes. Everyday science, how things work, body and mind.
  cut: {
    font: 'Display', upper: false, size: 84, change: 'wave', grain: 1,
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
    font: 'Typed', upper: false, size: 78, change: 'sheet', grain: 1.4,
    colors: { ink: '#231f1c', paper: '#f4ecd8', tomato: '#c8261d', sky: '#3c6382', sun: '#ffd84a', mint: '#8fae8b', plum: '#6b4a5e', skin: '#c98158', hair: '#2b1d2a' },
    map: { space: '#d9c8a2', ocean: '#cfd6c6', deep: '#b9c4b4', land: '#efe2c0', line: '#6d5b3f', relief: 0.6, text: '#3b2e1e', halo: '#efe2c0' },
  },
  // White lines that draw themselves on a blue plan. Machines, technology, space, buildings, numbers.
  blueprint: {
    font: 'Mono', upper: false, size: 68, change: 'scan', grain: 0.5,
    colors: { ink: '#071d49', paper: '#eef6ff', tomato: '#ff7a59', sky: '#7cc4ff', sun: '#ffe066', mint: '#7ef0c5', plum: '#b79cff', skin: '#eef6ff', hair: '#eef6ff' },
    map: { space: '#0b2f73', ocean: '#0f3b8c', deep: '#0b2f73', land: '#1b52b0', line: '#cfe6ff', relief: 0.25, text: '#eef6ff', halo: '#0b2f73' },
  },
};
