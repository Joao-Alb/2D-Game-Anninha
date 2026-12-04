import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ACTORS } from '../config/actors.js';
import {
  CAPSULE_RADIUS_RATIO,
  CAPSULE_RADIAL_SEGMENTS,
  CAPSULE_CAP_SEGMENTS,
  NOSE_SIZE,
  NOSE_DEPTH,
  NOSE_HEIGHT_RATIO,
  NOSE_COLOR,
} from '../config/constants.js';
import { HIT_FLASH_SCALE_BOOST } from '../config/actorAnimation.js';
import { HIT_FLASH_SECONDS } from '../config/combat.js';
import { applyActorAnimation } from './actorAnimation.js';
import { createActorHitTint, setActorHitTint, disposeActorHitTint } from './actorHitTint.js';
import { createClipPlayer, playClip, updateClipPlayer, getClipNames, disposeClipPlayer } from './actorClipPlayer.js';

const NO_CLIPS = new Set();

function getCapsuleGeometry(actorId, resourceCache) {
  const { height } = ACTORS[actorId];
  const radius = height * CAPSULE_RADIUS_RATIO;
  const bodyLength = height - 2 * radius;
  return resourceCache.getOrCreate(`geometry:capsule:${actorId}`, () => (
    new THREE.CapsuleGeometry(radius, bodyLength, CAPSULE_CAP_SEGMENTS, CAPSULE_RADIAL_SEGMENTS)
  ));
}

function getColorMaterial(color, resourceCache) {
  return resourceCache.getOrCreate(`material:${color}`, () => new THREE.MeshLambertMaterial({ color }));
}

function getNoseGeometry(resourceCache) {
  return resourceCache.getOrCreate('geometry:nose', () => new THREE.BoxGeometry(NOSE_SIZE, NOSE_SIZE, NOSE_DEPTH));
}

function createCapsuleVisual(actorId, resourceCache) {
  const { height, placeholderColor } = ACTORS[actorId];
  const visual = new THREE.Group();

  const body = new THREE.Mesh(getCapsuleGeometry(actorId, resourceCache), getColorMaterial(placeholderColor, resourceCache));
  body.position.y = height / 2;
  visual.add(body);

  const nose = new THREE.Mesh(getNoseGeometry(resourceCache), getColorMaterial(NOSE_COLOR, resourceCache));
  nose.position.set(0, height * NOSE_HEIGHT_RATIO, height * CAPSULE_RADIUS_RATIO);
  visual.add(nose);

  return visual;
}

function disableSkinnedFrustumCulling(root) {
  root.traverse((child) => {
    if (child.isSkinnedMesh) {
      child.frustumCulled = false;
    }
  });
}

function createModelRoot(modelScene) {
  const root = SkeletonUtils.clone(modelScene);
  root.updateMatrixWorld(true);
  disableSkinnedFrustumCulling(root);
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.set(-center.x, -box.min.y, -center.z);
  return root;
}

function createModelVisual(modelRoot) {
  const visual = new THREE.Group();
  visual.add(modelRoot);
  return visual;
}

function getHalfDepth(visual) {
  const size = new THREE.Box3().setFromObject(visual).getSize(new THREE.Vector3());
  return size.z / 2;
}

function createModelParts(actorId, model) {
  const modelRoot = createModelRoot(model.scene);
  const clipPlayer = createClipPlayer(modelRoot, model.animations, ACTORS[actorId].clips);
  return { visual: createModelVisual(modelRoot), clipPlayer };
}

function createVisualParts(actorId, model, resourceCache) {
  if (model) {
    return createModelParts(actorId, model);
  }
  return { visual: createCapsuleVisual(actorId, resourceCache), clipPlayer: null };
}

export function createActorMesh(actorId, model, resourceCache) {
  const actorMesh = new THREE.Group();
  const { visual, clipPlayer } = createVisualParts(actorId, model, resourceCache);
  actorMesh.add(visual);
  actorMesh.scale.setScalar(ACTORS[actorId].scale);
  actorMesh.userData.visual = visual;
  actorMesh.userData.lyingHeight = getHalfDepth(visual);
  actorMesh.userData.hitTint = createActorHitTint(visual);
  actorMesh.userData.clipPlayer = clipPlayer;
  actorMesh.userData.clipNames = clipPlayer ? getClipNames(clipPlayer) : NO_CLIPS;
  return actorMesh;
}

function getHitScale(actorState) {
  const flashRatio = actorState.hitFlashRemaining / HIT_FLASH_SECONDS;
  return ACTORS[actorState.actorId].scale * (1 + HIT_FLASH_SCALE_BOOST * flashRatio);
}

function updateClips(actorMesh, actorState, delta) {
  const { clipPlayer } = actorMesh.userData;
  if (clipPlayer === null) {
    return;
  }
  playClip(clipPlayer, actorState.clip);
  updateClipPlayer(clipPlayer, delta);
}

export function updateActorMesh(actorMesh, actorState, delta, hitTintAmount) {
  actorMesh.visible = actorState.visible;
  actorMesh.position.set(actorState.x, 0, actorState.z);
  actorMesh.rotation.y = actorState.facing;
  actorMesh.scale.setScalar(getHitScale(actorState));
  setActorHitTint(actorMesh.userData.hitTint, hitTintAmount);
  updateClips(actorMesh, actorState, delta);
  const { visual, lyingHeight, clipNames } = actorMesh.userData;
  applyActorAnimation(visual, actorState, lyingHeight, clipNames);
}

function disposeSkeletons(root) {
  root.traverse((child) => {
    if (child.isSkinnedMesh) {
      child.skeleton.dispose();
    }
  });
}

export function disposeActorMesh(actorMesh) {
  disposeActorHitTint(actorMesh.userData.hitTint);
  const { clipPlayer } = actorMesh.userData;
  if (clipPlayer !== null) {
    disposeClipPlayer(clipPlayer);
  }
  disposeSkeletons(actorMesh);
}
