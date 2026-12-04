export function createResourceCache() {
  const resources = new Map();

  function getOrCreate(key, createResource) {
    if (!resources.has(key)) {
      resources.set(key, createResource());
    }
    return resources.get(key);
  }

  function disposeAll() {
    resources.forEach((resource) => resource.dispose());
    resources.clear();
  }

  return { getOrCreate, disposeAll };
}
