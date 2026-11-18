const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// expo-sqlite's web build imports its SQLite WASM binary as an asset. Metro does
// not treat `.wasm` as a resolvable asset by default, which breaks web bundling.
if (!config.resolver.assetExts.includes("wasm")) {
  config.resolver.assetExts.push("wasm");
}

module.exports = withNativeWind(config, { input: "./src/global.css" });
