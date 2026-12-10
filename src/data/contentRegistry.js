// Discovers all authored lesson JSON files under src/data/content/<roadmapId>/<moduleId>/<topicId>.json
// Using eager: false keeps initial bundle tiny and loads lessons on demand.
const lazyModules = import.meta.glob('./content/**/*.json');

// Also keep a lightweight eager index of keys & aggregated metadata?
// Wait: Vite's import.meta.glob keys immediately tell us which files exist!
const AVAILABLE_PATHS = new Set(Object.keys(lazyModules));

function pathFor(roadmapId, moduleId, topicId) {
  return `./content/${roadmapId}/${moduleId}/${topicId}.json`;
}

export function isTopicAuthored(roadmapId, moduleId, topicId) {
  return AVAILABLE_PATHS.has(pathFor(roadmapId, moduleId, topicId));
}

export function getAuthoredTopicKeys() {
  const keys = [];
  for (const p of AVAILABLE_PATHS) {
    // "./content/python/fundamentals/variables.json"
    const match = p.match(/^\.\/content\/([^/]+)\/([^/]+)\/([^/]+)\.json$/);
    if (match) {
      keys.push(`${match[1]}/${match[2]}/${match[3]}`);
    }
  }
  return keys;
}

const cache = new Map();

export async function loadTopicContent(roadmapId, moduleId, topicId) {
  const key = `${roadmapId}/${moduleId}/${topicId}`;
  if (cache.has(key)) return cache.get(key);

  const p = pathFor(roadmapId, moduleId, topicId);
  const loader = lazyModules[p];
  if (!loader) return null;

  const mod = await loader();
  const data = mod.default || mod;
  cache.set(key, data);
  return data;
}

export async function loadAllAuthoredTopics() {
  const entries = await Promise.all(
    Array.from(AVAILABLE_PATHS).map(async (p) => {
      const match = p.match(/^\.\/content\/([^/]+)\/([^/]+)\/([^/]+)\.json$/);
      if (!match) return null;
      const [, roadmapId, moduleId, topicId] = match;
      const content = await loadTopicContent(roadmapId, moduleId, topicId);
      return {
        key: `${roadmapId}/${moduleId}/${topicId}`,
        roadmapId,
        moduleId,
        topicId,
        content,
      };
    })
  );
  return entries.filter(Boolean);
}
