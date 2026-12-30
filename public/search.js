async function read(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error(path);
  return r.text();
}
async function init() {
  importScripts("./runtime/pyodide.js");
  const [py, src, data] = await Promise.all([
    loadPyodide({ indexURL: new URL("./runtime/", location.href).href }),
    read("./engine.py"),
    read("./catalog.tsv"),
  ]);
  py.globals.set("data", data);
  py.runPython(src + "\nimport json\nidx=Index(data)");
  return py;
}
const ready = init().catch(() => null);
onmessage = async ({ data: { id, q, topics } }) => {
  try {
    const py = await ready;
    py.globals.set("query", q);
    py.globals.set("prefs", JSON.stringify(topics));
    postMessage({
      id,
      hits: JSON.parse(
        py.runPython("json.dumps(idx.search(query, json.loads(prefs)))"),
      ),
    });
  } catch {
    postMessage({ id, error: true });
  }
};
