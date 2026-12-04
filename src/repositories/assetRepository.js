import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

export async function loadModel(path) {
  const gltf = await gltfLoader.loadAsync(path);
  return { scene: gltf.scene, animations: gltf.animations };
}
