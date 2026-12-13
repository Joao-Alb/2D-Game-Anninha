import { CATERPILLAR_BODY_PARTS } from './caterpillarBody.js';

export const ACTORS = {
  ela: {
    nameKey: 'elaName',
    modelPath: null,
    placeholderColor: 0xe85d9e,
    height: 1.7,
    scale: 1,
  },
  eu: {
    nameKey: 'euName',
    modelPath: null,
    placeholderColor: 0x4a90d9,
    height: 1.8,
    scale: 1,
  },
  robo: {
    nameKey: 'robotName',
    modelPath: '/assets/models/robo.glb',
    placeholderColor: 0x8a8a99,
    height: 6.5,
    scale: 1.35,
    clips: {
      idle: 'Idle',
      walk: 'Walking',
      attack: 'Punch',
      fall: 'Death',
      jump: 'Jump',
      dance: 'Dance',
      wave: 'Wave',
      yes: 'Yes',
      no: 'No',
      thumbsUp: 'ThumbsUp',
      sit: 'Sitting',
    },
  },
  taturana: {
    nameKey: 'caterpillarName',
    modelPath: null,
    placeholderColor: 0x58b13a,
    height: 2.8,
    scale: 1,
    bodyParts: CATERPILLAR_BODY_PARTS,
    fallsOnSide: true,
  },
};

export const PLAYER_ID = 'player';

export const ACTOR_ROLES = {
  player: 'player',
  companion: 'companion',
  enemy: 'enemy',
};

export const ACTOR_POSES = {
  standing: 'standing',
  lying: 'lying',
};
