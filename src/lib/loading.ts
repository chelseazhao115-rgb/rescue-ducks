import type { ComponentType } from "react";

export interface PreparedScreens {
  home: ComponentType;
  game: ComponentType;
}

// Keep decoded images alive while the app is open, including after route changes.
const images = new Map<string, Promise<HTMLImageElement>>();

export function prepareImage(src: string): Promise<HTMLImageElement> {
  const cached = images.get(src);
  if (cached) return cached;
  const task = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    let settled = false;
    const timer = window.setTimeout(() => finish(new Error(`Timed out: ${src}`)), 40000);
    function finish(error?: Error) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      image.onload = image.onerror = null;
      if (error) reject(error); else resolve(image);
    }
    image.onload = () => image.decode().then(() => finish(), () => finish(new Error(`Cannot decode: ${src}`)));
    image.onerror = () => finish(new Error(`Cannot load: ${src}`));
    image.src = src;
  });
  images.set(src, task);
  void task.catch(() => images.delete(src));
  return task;
}

export const STARTUP_IMAGES = [
  "homescreen-back", "home", "duck_2d_pure", "stage-1-background", "chelsea2", "chelsea3",
  "scene1", "scene2-back", "scene2", "scene3-Chelsea", "scene4", "scene5", "victory", "lose",
].map((name) => `/optimized/${name}.webp`);

export async function prepareApplication(report: (progress: number) => void): Promise<PreparedScreens> {
  const sources = [...STARTUP_IMAGES, "/loading/loading-2.webp", "/loading/loading-3.webp"];
  let completed = 0;
  const total = sources.length + 2;
  const done = () => report(++completed / total);
  const components = Promise.all([
    import("@/components/home/HomeScreen"),
    import("@/components/game/GameScreen"),
  ]).then(([home, game]) => { done(); return { home: home.HomeScreen, game: game.GameScreen }; });
  // Explicitly request the faces used by the screens, with a nonblocking fallback.
  const fonts = Promise.race([
    Promise.all([document.fonts.load('700 16px Nunito'), document.fonts.load('600 16px Quicksand')]).catch(() => {}),
    new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
  ]).then(done);

  // Limit simultaneous decodes so startup work does not monopolize the main thread.
  let next = 0;
  const worker = async () => {
    while (next < sources.length) {
      const src = sources[next++];
      await prepareImage(src);
      done();
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    }
  };
  const [screens] = await Promise.all([components, fonts, ...Array.from({ length: 3 }, worker)]);
  return screens;
}
