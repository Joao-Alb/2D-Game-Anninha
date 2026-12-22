export const PLATFORMER_ANIMATIONS = {
  hop: 'hop',
  shake: 'shake',
  fall: 'fall',
  collapse: 'collapse',
  emerge: 'emerge',
};

export const AIR_JUMP_SPIN_ANIMATION = 'airJumpSpin';
export const AIR_JUMP_SPIN_SECONDS = 0.28;
export const HOP_COUNT = 3;
export const HOP_HEIGHT = 0.7;
export const SHAKE_CYCLES = 10;
export const SHAKE_DISTANCE = 0.12;
export const FALL_BLINKS = 8;
export const FALL_SINK_DISTANCE = 0.8;
export const COLLAPSE_ANGLE = Math.PI * 0.48;
export const COLLAPSE_BLINK_START = 0.7;
export const EMERGE_DEPTH_TILES = 6;
export const EMERGE_SHAKE_CYCLES = 14;
export const EMERGE_SHAKE_DISTANCE = 0.08;
export const NO_CLIP_BELOW_Y = -1000;
export const CRAWL_WAVE_SPEED = 7;
export const CRAWL_WAVE_PHASE = 0.9;
export const CRAWL_WAVE_HEIGHT = 0.16;
export const CATERPILLAR_SEGMENT_COUNT = 5;
export const CATERPILLAR_SEGMENT_SPACING = 1.1;
export const CATERPILLAR_HEAD_OFFSET = 2.8;
export const CATERPILLAR_FIRST_BODY_OFFSET = 1.3;
export const BLINK_PERIOD_SECONDS = 0.1;
export const DOWNED_OPACITY = 0.35;
export const ROBOT_STEP_SECONDS = 0.3;
export const BANDIT_STEP_SECONDS = 0.24;
export const BANDIT_STEP_BOB_HEIGHT = 0.08;
export const DEFAULT_STEP_BOB_HEIGHT = 0.1;
export const DEFAULT_ANIMATION_SECONDS = 1;
export const DEFEAT_FALL_SECONDS = 0.6;
export const ANDEAN_WOMAN_STEP_SECONDS = 0.28;
export const ANDEAN_WOMAN_STEP_BOB_HEIGHT = 0.06;
export const AGUNE_CAR_STEP_SECONDS = 0.1;
export const AGUNE_CAR_STEP_BOB_HEIGHT = 0.03;
export const ETZINHO_STEP_SECONDS = 0.22;
export const ETZINHO_STEP_BOB_HEIGHT = 0.08;
export const ET_STEP_SECONDS = 0.4;
export const ET_STEP_BOB_HEIGHT = 0.05;
export const BEACH_FRIEND_STEP_SECONDS = 0.26;
export const BEACH_FRIEND_STEP_BOB_HEIGHT = 0.06;
export const BEACH_ROBOT_STEP_SECONDS = 0.3;
export const BEACH_ROBOT_STEP_BOB_HEIGHT = 0.05;
export const CRAB_STEP_SECONDS = 0.18;
export const CRAB_STEP_BOB_HEIGHT = 0.03;
export const SABRINA_STEP_SECONDS = 0.26;
export const SABRINA_STEP_BOB_HEIGHT = 0.07;
export const SABRINA_SINGING_STEP_SECONDS = 0.45;
export const SABRINA_SINGING_BOB_HEIGHT = 0.04;
export const DANCER_STEP_SECONDS = 0.2;
export const DANCER_STEP_BOB_HEIGHT = 0.08;
export const SAUCER_BLINK_SECONDS = 0.35;
export const SAUCER_HOVER_BOB_HEIGHT = 0.04;
const SERPENT_SEGMENT_COUNT = 5;
const SERPENT_SEGMENT_SPACING = 1;
const SERPENT_HEAD_OFFSET = 2.5;
const SERPENT_MIDDLE_BODY_INDEX = (SERPENT_SEGMENT_COUNT - 1) / 2;

export const SERPENT_PIECE_OFFSETS = [
  -SERPENT_HEAD_OFFSET,
  ...Array.from({ length: SERPENT_SEGMENT_COUNT }, (_, index) => (index - SERPENT_MIDDLE_BODY_INDEX) * SERPENT_SEGMENT_SPACING),
  SERPENT_HEAD_OFFSET,
];
export const SERPENT_WAVE_HEIGHT = 0.06;
export const POSE_TRANSITION_SECONDS = 0.4;
export const NORMAL_SCALE = 1;
export const SITTING_SCALE_Y = 0.62;
export const SITTING_SCALE_X = 1.12;

export const DEFAULT_POSE = 'standing';

export const PLATFORMER_POSES = {
  standing: 0,
  sitting: 1,
};
