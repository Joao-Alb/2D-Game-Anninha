import { describe, it, expect } from 'vitest';
import { GEOMETRY_FACTORIES } from '../../src/objects/sceneryMesh.js';
import { SCENERY_SHAPES, LABEL_SHAPE, SPHERE_SHAPE } from '../../src/config/sceneryPrefabs.js';

describe('scenery shapes', () => {
  it('has a geometry factory for every shape accepted by the config', () => {
    expect(Object.keys(GEOMETRY_FACTORIES).sort()).toEqual([...SCENERY_SHAPES].sort());
  });

  it('builds the label as a flat plane with the size of the label', () => {
    const geometry = GEOMETRY_FACTORIES[LABEL_SHAPE]({ width: 3, height: 1.5 });
    expect(geometry.type).toBe('PlaneGeometry');
    expect(geometry.parameters.width).toBe(3);
    expect(geometry.parameters.height).toBe(1.5);
  });

  it('builds the sphere with the radius of the shape', () => {
    const geometry = GEOMETRY_FACTORIES[SPHERE_SHAPE]({ radius: 1.4 });
    expect(geometry.type).toBe('SphereGeometry');
    expect(geometry.parameters.radius).toBe(1.4);
  });
});
