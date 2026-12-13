import * as THREE from 'three';
import {
  LABEL_PIXELS_PER_METER,
  LABEL_FONT_FAMILY,
  LABEL_FONT_WEIGHT,
  LABEL_REFERENCE_FONT_PIXELS,
  LABEL_TEXT_FILL_RATIO,
  LABEL_TEXTURE_ANISOTROPY,
} from '../config/constants.js';

function toCssColor(hexColor) {
  return `#${hexColor.toString(16).padStart(6, '0')}`;
}

function toFont(fontPixels) {
  return `${LABEL_FONT_WEIGHT} ${fontPixels}px ${LABEL_FONT_FAMILY}`;
}

function getFittingFontPixels(context, canvas, text) {
  context.font = toFont(LABEL_REFERENCE_FONT_PIXELS);
  const referenceWidth = context.measureText(text).width;
  const fontPixelsByWidth = (LABEL_REFERENCE_FONT_PIXELS * canvas.width * LABEL_TEXT_FILL_RATIO) / referenceWidth;
  const fontPixelsByHeight = canvas.height * LABEL_TEXT_FILL_RATIO;
  return Math.min(fontPixelsByWidth, fontPixelsByHeight);
}

function paintLabel(canvas, label) {
  const context = canvas.getContext('2d');
  context.fillStyle = toCssColor(label.background);
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = toFont(getFittingFontPixels(context, canvas, label.text));
  context.fillStyle = toCssColor(label.color);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label.text, canvas.width / 2, canvas.height / 2);
}

function createLabelTexture(label) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(label.size.width * LABEL_PIXELS_PER_METER);
  canvas.height = Math.ceil(label.size.height * LABEL_PIXELS_PER_METER);
  paintLabel(canvas, label);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = LABEL_TEXTURE_ANISOTROPY;
  return texture;
}

function buildLabelKey(label) {
  return [label.text, label.color, label.background, label.size.width, label.size.height].join(':');
}

export function getLabelMaterial(label, resourceCache) {
  const key = buildLabelKey(label);
  const texture = resourceCache.getOrCreate(`texture:label:${key}`, () => createLabelTexture(label));
  return resourceCache.getOrCreate(`material:label:${key}`, () => new THREE.MeshBasicMaterial({ map: texture }));
}
