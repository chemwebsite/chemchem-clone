const CACHE_NAME = "chemchem-offi-v44";

const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles/style.css",
  "./game-engine.js",
  "./script.js",
  "./forest-engine.js",
  "./forest.js",
  "./fight-engine.js",
  "./fight.js",
  "./pigeon-engine.js",
  "./pigeon.js",
  "./incoherence-engine.js",
  "./incoherence.js",
  "./fonts/OpenSans-Regular.ttf",
  "./fonts/OpenSans-SemiBold.ttf",
  "./fonts/OpenSans-Bold.ttf"
];

const IMAGE_FILES = [
  "combi c 1.png", "combi c 2.png", "combi c 3.png", "combi c 4.png",
  "combi c 5.png", "combi c 6.png", "combi c 7.png", "combi c 8.png",
  "combi c 9.png", "combi c 10.png", "combi c 11.png", "combi c 12.png",
  "combi joker.png", "combi arrière.png", "logo chemchem.png",
  "image icon chemchem.png", "image logo paramètre.png",

  "fr combi r 1.png", "fr combi r 2.png", "fr combi r 3.png",
  "fr combi r 4.png", "fr combi r 5.png", "fr combi r 6.png",
  "fr combi r 7.png",

  "en combi r 1.png", "en combi r 2.png", "en combi r 3.png",
  "en combi r 4.png", "en combi r 5.png", "en combi r 6.png",
  "en combi r 7.png",

  "forêt feu.png", "forêt eau.png", "forêt terre.png", "forêt vent.png",
  "forêt éther.png", "forêt aigle.png", "forêt pont de bois.png",
  "forêt serpent.png", "forêt arrière.png",

  ...Array.from({ length: 11 }, (_, index) => `fight ${index + 1}.png`),
  "fight boom.png", "fight chaos.png", "fight titre.png",
  "fight derrière.png",

  ...Array.from({ length: 8 }, (_, index) => `fr fight r ${index + 1}.png`),
  ...Array.from({ length: 8 }, (_, index) => `en fight r ${index + 1}.png`),
  ...Array.from({ length: 12 }, (_, index) => `fr forêt r ${index + 1}.png`),
  ...Array.from({ length: 12 }, (_, index) => `en forêt r ${index + 1}.png`),

  "pigeon titre.png",
  "pigeon vert.png", "pigeon brun.png", "pigeon mauve.png",
  "pigeon orange.png", "pigeon bleu.png", "pigeon rouge.png",

  ...Array.from({ length: 4 }, (_, index) => `pigeon ville ${index + 1}.png`),
  ...Array.from({ length: 14 }, (_, index) => `pigeon messages ${index + 1}.png`),
  ...Array.from({ length: 10 }, (_, index) => `pigeon surprises ${index + 1}.png`),
  ...Array.from({ length: 15 }, (_, index) => `pigeon actions ${index + 1}.png`),
  ...Array.from({ length: 10 }, (_, index) => `pigeon actions chiffre ${index + 1}.png`),
  ...Array.from({ length: 3 }, (_, index) => `pigeon graines chiffre ${index + 1}.png`),

  "pigeon derrière actions.png",
  "pigeon derrière messages.png",
  "pigeon derrière surprises.png",
  "pigeon derrière graines.png",

  "inco derrière mots.png",
  "inco derrière situations.png",
  "inco titre.png",
  ...Array.from({ length: 7 }, (_, index) => `fr inco r ${index + 1}.png`),
  ...Array.from({ length: 7 }, (_, index) => `en inco r ${index + 1}.png`),

  ...Array.from({ length: 12 }, (_, index) => `pigeon r ${index + 1}.png`)
].map((name) => `./images/${encodeURIComponent(name.normalize("NFC"))}`);

const INCO_IMAGE_FILES = [
  "image logo paramètre.png",
  "inco derrière mots.png"
].map((name) => `./images/${encodeURIComponent(name.normalize("NFC"))}`);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

        const allFiles = [...CORE_FILES, ...IMAGE_FILES, ...INCO_IMAGE_FILES];
    const batchSize = 10;

    for (let index = 0; index < allFiles.length; index += batchSize) {
      const batch = allFiles.slice(index, index + batchSize);

      await Promise.all(batch.map(async (url) => {
        try {
          const separator = url.includes("?") ? "&" : "?";
          const response = await fetch(
            `${url}${separator}__cache=${CACHE_NAME}`,
            { cache: "reload" }
          );

          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          await cache.put(url, response.clone());
        } catch (error) {
          console.warn("Ressource non mise en cache :", url, error);
        }
      }));
    }

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);

      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, response.clone());
      }

      return response;
    } catch (error) {
      if (event.request.mode === "navigate") {
        return (await caches.match("./index.html")) || Response.error();
      }

      return new Response("Hors connexion", {
        status: 503,
        statusText: "Offline"
      });
    }
  })());
});
