import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

export async function loadModel(path) {
  const gltf = await gltfLoader.loadAsync(path);
  return { scene: gltf.scene, animations: gltf.animations };
}

export async function loadPixelTexture(url) {
  const texture = await textureLoader.loadAsync(url);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
