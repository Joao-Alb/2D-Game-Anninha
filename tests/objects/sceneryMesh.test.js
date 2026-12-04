import { describe, it, expect } from 'vitest';
import { GEOMETRY_FACTORIES } from '../../src/objects/sceneryMesh.js';
import { SCENERY_SHAPES } from '../../src/config/sceneryPrefabs.js';

describe('scenery shapes', () => {
  it('has a geometry factory for every shape accepted by the config', () => {
    expect(Object.keys(GEOMETRY_FACTORIES).sort()).toEqual([...SCENERY_SHAPES].sort());
  });
});
