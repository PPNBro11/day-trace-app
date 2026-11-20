import * as Network from "expo-network";

/**
 * Thrown before a network request when the device reports no connection.
 * DayTrace is online-only, so failing early is clearer than waiting for the
 * Firebase SDK's own retry window.
 */
export class OfflineError extends Error {
  constructor() {
    super("The device is offline.");
    this.name = "OfflineError";
  }
}

/**
 * Reading the network state is a native round-trip, so the result is reused
 * briefly. This avoids four checks when one screen loads four things.
 */
const CACHE_MS = 5000;

let cached: { checkedAt: number; online: boolean } | null = null;

async function detectOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();

    // `isInternetReachable` may be null while the platform is still checking;
    // only an explicit `false` means "no internet".
    return (
      state.isConnected !== false && state.isInternetReachable !== false
    );
  } catch (error) {
    // If the platform cannot report its state, let Firebase try. A real
    // network failure still surfaces as a friendly Firestore error.
    console.warn("Could not read the network state", error);
    return true;
  }
}

/** Throws `OfflineError` when the device has no usable connection. */
export async function assertOnline(): Promise<void> {
  const now = Date.now();

  if (cached && now - cached.checkedAt < CACHE_MS) {
    if (!cached.online) {
      throw new OfflineError();
    }

    return;
  }

  const online = await detectOnline();
  cached = { checkedAt: now, online };

  if (!online) {
    throw new OfflineError();
  }
}

/** Lets tests and manual retries re-check immediately. */
export function resetConnectivityCache(): void {
  cached = null;
}
