import type { VyrXElectronApi } from "../electron/preload";

declare global {
  interface Window {
    vyrxElectron?: VyrXElectronApi;
  }
}

export {};
