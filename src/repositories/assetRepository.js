import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();

export async function loadPixelTexture(url) {
  const texture = await textureLoader.loadAsync(url);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
