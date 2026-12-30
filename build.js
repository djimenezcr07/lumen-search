import { build } from "vite";
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/runtime", { recursive: true });
for (const f of [
  "pyodide.js",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "pyodide-lock.json",
  "python_stdlib.zip",
  "package.json",
])
  copyFileSync("node_modules/pyodide/" + f, "public/runtime/" + f);
for (const f of ["engine.py", "catalog.tsv"]) copyFileSync(f, "public/" + f);
await build({ base: "./" });
