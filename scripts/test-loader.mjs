/**
 * Resolve hooks for `node --test`.
 *
 * The app is bundled by Metro, which resolves extensionless imports and the
 * `@/*` path alias. Node's native TypeScript support does neither, so the unit
 * tests use this hook. It only runs through `npm test`; it is never part of the
 * app bundle.
 */
import { existsSync, statSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const EXTENSIONS = [".ts", ".tsx", ".mts", ".js", ".mjs", ".json"];

function resolveCandidate(basePath) {
  if (existsSync(basePath) && statSync(basePath).isFile()) {
    return basePath;
  }

  for (const extension of EXTENSIONS) {
    const withExtension = `${basePath}${extension}`;

    if (existsSync(withExtension)) {
      return withExtension;
    }
  }

  for (const extension of EXTENSIONS) {
    const index = resolvePath(basePath, `index${extension}`);

    if (existsSync(index)) {
      return index;
    }
  }

  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const found = resolveCandidate(
      resolvePath(projectRoot, "src", specifier.slice(2)),
    );

    if (found) {
      return { url: pathToFileURL(found).href, shortCircuit: true };
    }
  }

  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    context.parentURL?.startsWith("file:")
  ) {
    const found = resolveCandidate(
      resolvePath(dirname(fileURLToPath(context.parentURL)), specifier),
    );

    if (found) {
      return { url: pathToFileURL(found).href, shortCircuit: true };
    }
  }

  return nextResolve(specifier, context);
}
