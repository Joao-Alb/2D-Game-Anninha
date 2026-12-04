import * as THREE from 'three';
import { CLIP_CROSS_FADE_SECONDS, ONE_SHOT_CLIPS } from '../config/actorAnimation.js';

function configureAction(action, logicalName) {
  if (ONE_SHOT_CLIPS.includes(logicalName)) {
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
  }
}

function addAction(actions, mixer, animations, [logicalName, clipName]) {
  const clip = THREE.AnimationClip.findByName(animations, clipName);
  if (clip === null) {
    console.warn(`Clip "${clipName}" of "${logicalName}" not found in the model`);
    return;
  }
  const action = mixer.clipAction(clip);
  configureAction(action, logicalName);
  actions.set(logicalName, action);
}

export function createClipPlayer(root, animations, clips) {
  if (clips === undefined || animations.length === 0) {
    return null;
  }
  const mixer = new THREE.AnimationMixer(root);
  const actions = new Map();
  Object.entries(clips).forEach((entry) => addAction(actions, mixer, animations, entry));
  return { root, mixer, actions, currentName: null };
}

export function playClip(player, logicalName) {
  const next = player.actions.get(logicalName);
  if (next === undefined || logicalName === player.currentName) {
    return;
  }
  const previous = player.actions.get(player.currentName);
  next.reset();
  if (previous !== undefined) {
    next.fadeIn(CLIP_CROSS_FADE_SECONDS);
    previous.fadeOut(CLIP_CROSS_FADE_SECONDS);
  }
  next.play();
  player.currentName = logicalName;
}

export function updateClipPlayer(player, delta) {
  player.mixer.update(delta);
}

export function getClipNames(player) {
  return new Set(player.actions.keys());
}

export function disposeClipPlayer(player) {
  player.mixer.stopAllAction();
  player.mixer.uncacheRoot(player.root);
}
