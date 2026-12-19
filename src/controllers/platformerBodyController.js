import {
  GRAVITY,
  MAX_FALL_SPEED,
  WALK_SPEED,
  JUMP_SPEED,
  AIR_JUMPS,
  AIR_JUMP_SPEED,
  COYOTE_SECONDS,
  JUMP_BUFFER_SECONDS,
  MAX_PHYSICS_DELTA_SECONDS,
  COLLISION_EPSILON,
} from '../config/platformer/physics.js';

export function buildBodyFields({ x, y, width, height, facing = 1 }) {
  return {
    x,
    y,
    width,
    height,
    facing,
    velocityX: 0,
    velocityY: 0,
    onGround: false,
    coyoteRemaining: 0,
    jumpBufferRemaining: 0,
    jumpHeld: false,
    facingHoldRemaining: 0,
    airJumpsRemaining: AIR_JUMPS,
    airJumpEffectPending: false,
    safeX: x,
    safeY: y,
  };
}

export function clampPhysicsDelta(delta) {
  return Math.min(Math.max(delta, 0), MAX_PHYSICS_DELTA_SECONDS);
}

export function getFirstColumn(body) {
  return Math.floor(body.x - body.width / 2 + COLLISION_EPSILON);
}

export function getLastColumn(body) {
  return Math.ceil(body.x + body.width / 2 - COLLISION_EPSILON) - 1;
}

export function getFirstRow(body) {
  return Math.floor(body.y + COLLISION_EPSILON);
}

export function getLastRow(body) {
  return Math.ceil(body.y + body.height - COLLISION_EPSILON) - 1;
}

function isColumnBlocked(body, column, isSolid) {
  for (let row = getFirstRow(body); row <= getLastRow(body); row += 1) {
    if (isSolid(column, row)) {
      return true;
    }
  }
  return false;
}

function isRowBlocked(body, row, isSolid) {
  for (let column = getFirstColumn(body); column <= getLastColumn(body); column += 1) {
    if (isSolid(column, row)) {
      return true;
    }
  }
  return false;
}

function findBlockingColumnGoingRight(body, isSolid) {
  for (let column = getFirstColumn(body); column <= getLastColumn(body); column += 1) {
    if (isColumnBlocked(body, column, isSolid)) {
      return column;
    }
  }
  return null;
}

function findBlockingColumnGoingLeft(body, isSolid) {
  for (let column = getLastColumn(body); column >= getFirstColumn(body); column -= 1) {
    if (isColumnBlocked(body, column, isSolid)) {
      return column;
    }
  }
  return null;
}

function findBlockingRowGoingUp(body, isSolid) {
  for (let row = getFirstRow(body); row <= getLastRow(body); row += 1) {
    if (isRowBlocked(body, row, isSolid)) {
      return row;
    }
  }
  return null;
}

function findBlockingRowGoingDown(body, isSolid) {
  for (let row = getLastRow(body); row >= getFirstRow(body); row -= 1) {
    if (isRowBlocked(body, row, isSolid)) {
      return row;
    }
  }
  return null;
}

function updateTimers(body, jumpPressed, delta) {
  body.facingHoldRemaining = Math.max(0, body.facingHoldRemaining - delta);
  if (jumpPressed) {
    body.jumpBufferRemaining = JUMP_BUFFER_SECONDS;
  } else {
    body.jumpBufferRemaining = Math.max(0, body.jumpBufferRemaining - delta);
  }
  if (body.onGround) {
    body.coyoteRemaining = COYOTE_SECONDS;
  } else {
    body.coyoteRemaining = Math.max(0, body.coyoteRemaining - delta);
  }
}

function applyHorizontalIntent(body, moveX) {
  body.velocityX = moveX * WALK_SPEED;
  if (moveX !== 0 && body.facingHoldRemaining <= 0) {
    body.facing = Math.sign(moveX);
  }
}

function tryJump(body) {
  if (body.jumpBufferRemaining <= 0 || body.coyoteRemaining <= 0) {
    return false;
  }
  body.velocityY = JUMP_SPEED;
  body.coyoteRemaining = 0;
  body.jumpBufferRemaining = 0;
  body.onGround = false;
  return true;
}

function tryAirJump(body, isNewPress) {
  if (!isNewPress || body.airJumpsRemaining <= 0) {
    return;
  }
  body.airJumpsRemaining -= 1;
  body.velocityY = AIR_JUMP_SPEED;
  body.jumpBufferRemaining = 0;
  body.airJumpEffectPending = true;
}

function isNewJumpPress(body, jumpPressed) {
  const isNewPress = jumpPressed && !body.jumpHeld;
  body.jumpHeld = jumpPressed;
  return isNewPress;
}

function applyGravity(body, delta) {
  const previousVelocityY = body.velocityY;
  body.velocityY = Math.max(-MAX_FALL_SPEED, previousVelocityY - GRAVITY * delta);
  return ((previousVelocityY + body.velocityY) / 2) * delta;
}

function moveHorizontally(body, delta, isSolid) {
  body.x += body.velocityX * delta;
  if (body.velocityX > 0) {
    const column = findBlockingColumnGoingRight(body, isSolid);
    if (column !== null) {
      body.x = column - body.width / 2;
      body.velocityX = 0;
    }
  }
  if (body.velocityX < 0) {
    const column = findBlockingColumnGoingLeft(body, isSolid);
    if (column !== null) {
      body.x = column + 1 + body.width / 2;
      body.velocityX = 0;
    }
  }
}

function landOnRow(body, row) {
  body.y = row + 1;
  body.velocityY = 0;
  body.onGround = true;
  body.airJumpsRemaining = AIR_JUMPS;
}

function bumpHeadOnRow(body, row) {
  body.y = row - body.height;
  body.velocityY = 0;
}

function moveVertically(body, displacement, isSolid) {
  body.onGround = false;
  body.y += displacement;
  if (displacement > 0) {
    const row = findBlockingRowGoingUp(body, isSolid);
    if (row !== null) {
      bumpHeadOnRow(body, row);
    }
  }
  if (displacement < 0) {
    const row = findBlockingRowGoingDown(body, isSolid);
    if (row !== null) {
      landOnRow(body, row);
    }
  }
}

function rememberSafeSpot(body) {
  if (body.onGround) {
    body.safeX = body.x;
    body.safeY = body.y;
  }
}

export function stepBody(body, intent, rawDelta, isSolid) {
  const delta = clampPhysicsDelta(rawDelta);
  const isNewPress = isNewJumpPress(body, intent.jumpPressed);
  updateTimers(body, intent.jumpPressed, delta);
  applyHorizontalIntent(body, intent.moveX);
  if (!tryJump(body)) {
    tryAirJump(body, isNewPress);
  }
  const verticalDisplacement = applyGravity(body, delta);
  moveHorizontally(body, delta, isSolid);
  moveVertically(body, verticalDisplacement, isSolid);
  rememberSafeSpot(body);
}

export function returnToSafeSpot(body) {
  body.x = body.safeX;
  body.y = body.safeY;
  body.velocityX = 0;
  body.velocityY = 0;
}
