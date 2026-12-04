export const FLOW_STAGES = {
  intro: 'intro',
  levelIntro: 'levelIntro',
  playing: 'playing',
  levelCutscene: 'levelCutscene',
  levelOutro: 'levelOutro',
  levelDefeat: 'levelDefeat',
  victory: 'victory',
  defeat: 'defeat',
  ending: 'ending',
};

export const LEVEL_STAGES = [
  FLOW_STAGES.levelIntro,
  FLOW_STAGES.playing,
  FLOW_STAGES.levelCutscene,
  FLOW_STAGES.levelOutro,
  FLOW_STAGES.levelDefeat,
];

export const LEVEL_ACTIVE_STAGES = [
  FLOW_STAGES.levelIntro,
  FLOW_STAGES.playing,
  FLOW_STAGES.levelCutscene,
];

export const LEVEL_OUTRO_PAUSE_SECONDS = 1.5;
export const LEVEL_DEFEAT_PAUSE_SECONDS = 1;
export const MESSAGE_CONFIRM_DELAY_SECONDS = 0.6;

export const MESSAGE_SCREENS = {
  [FLOW_STAGES.victory]: {
    titleKey: 'victoryTitle',
    bodyKey: 'victoryBody',
    buttonKey: 'continueButton',
  },
  [FLOW_STAGES.defeat]: {
    titleKey: 'defeatTitle',
    bodyKey: 'defeatBody',
    buttonKey: 'retryButton',
  },
  [FLOW_STAGES.ending]: {
    titleKey: 'endingTitle',
    bodyKey: 'endingBody',
    buttonKey: 'restartButton',
  },
};

export const LEVEL_MESSAGE_KEYS = {
  [FLOW_STAGES.victory]: { titleKey: 'victoryTitleKey', bodyKey: 'victoryBodyKey' },
  [FLOW_STAGES.defeat]: { titleKey: 'defeatTitleKey', bodyKey: 'defeatBodyKey' },
};

export const SCREEN_NAMES = {
  intro: 'intro',
  level: 'level',
  message: 'message',
};

export const TEST_KEYS = {
  victory: 'KeyV',
  defeat: 'KeyL',
};
