const PISTOL_SHOT_WIDTH = 7;
const PISTOL_SHOT_HEIGHT = 4;

const PISTOL_SHOT_RECTS = [
  [1, 0, 5, 1, '#ffe98a'],
  [0, 1, 7, 2, '#f5c542'],
  [2, 1, 5, 2, '#fff3b8'],
  [4, 1, 2, 2, '#ffffff'],
  [1, 3, 5, 1, '#ffe98a'],
];

export const PISTOL_SPRITES = {
  pistolShot: { width: PISTOL_SHOT_WIDTH, height: PISTOL_SHOT_HEIGHT, rects: PISTOL_SHOT_RECTS },
};
