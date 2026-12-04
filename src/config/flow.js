export const FLOW_STAGES = {
  intro: 'intro',
  level: 'level',
  victory: 'victory',
  defeat: 'defeat',
  ending: 'ending',
};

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

export const SCREEN_NAMES = {
  intro: 'intro',
  level: 'level',
  message: 'message',
};

export const TEST_KEYS = {
  victory: 'KeyV',
  defeat: 'KeyF',
};
