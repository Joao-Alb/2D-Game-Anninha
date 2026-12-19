import { CRAWL_WAVE_SPEED, CRAWL_WAVE_PHASE, CRAWL_WAVE_HEIGHT } from '../config/platformer/animation.js';

export function getCrawlWaveHeight(walkCycleTime, segmentIndex, waveHeight = CRAWL_WAVE_HEIGHT) {
  return Math.max(0, Math.sin(walkCycleTime * CRAWL_WAVE_SPEED - segmentIndex * CRAWL_WAVE_PHASE)) * waveHeight;
}
