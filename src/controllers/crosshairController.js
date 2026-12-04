import { FLOW_STAGES } from '../config/flow.js';
import { getCurrentStage } from './gameFlowController.js';
import { isPointerLocked } from './inputController.js';

export function shouldShowCrosshair(stage, pointerLocked) {
  return stage === FLOW_STAGES.playing && pointerLocked;
}

export function getCrosshairVisible() {
  return shouldShowCrosshair(getCurrentStage(), isPointerLocked());
}
