import { getNextScreen } from '../controllers/gameFlowController.js';

export function goToNextScreen(goTo) {
  const nextScreen = getNextScreen();
  goTo(nextScreen.name, nextScreen.params);
}
