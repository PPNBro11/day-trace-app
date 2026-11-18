import type { Persistence } from "firebase/auth";

/**
 * The Firebase JS SDK ships `getReactNativePersistence` only in its React
 * Native entry point and omits it from the public web typings. The function is
 * present at runtime on native, so we add the missing declaration here.
 */
declare module "firebase/auth" {
  export function getReactNativePersistence(storage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
