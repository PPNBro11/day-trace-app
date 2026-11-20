/**
 * Registers the test resolve hooks. Passed to Node with
 *
 *   node --import ./scripts/test-node-loader.mjs --test …
 *
 * `module.register` is available on Node 20 and newer, which keeps `npm test`
 * working on the oldest Node version the project supports.
 */
import { register } from "node:module";

register("./test-loader.mjs", import.meta.url);
