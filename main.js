import "@fontsource-variable/manrope";
import "./style.css";
import "./wave.js";
import {
  createElement,
  Search,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Github,
  Languages,
  Info,
  X,
  BookOpen,
  CodeXml,
  ChartColumn,
  Brain,
} from "lucide";
const $ = (s) => document.querySelector(s);
const el = (tag, txt = "") => {
  let e = document.createElement(tag);
  e.textContent = txt;
  return e;
};
const icon = (shape, size = 18) => {
  const e = createElement(shape);
  e.setAttribute("width", size);
  e.setAttribute("height", size);
  e.setAttribute("aria-hidden", "true");
  return e;
};
function button(name, fn, shape, active) {
  const b = el("button");
  b.type = "button";
  b.setAttribute("aria-label", name);
  b.title = name;
  if (shape) b.append(icon(shape));
  if (name) b.append(el("span", name));
  if (active !== undefined) b.setAttribute("aria-pressed", active);
  b.onclick = fn;
  return b;
}
function get(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem("lumen:" + k)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("lumen:" + k, JSON.stringify(v));
  } catch {
    alert(t("Solo se conserva en esta sesión", "Saved for this session only"));
  }
}
let lang = get("lang", "es"),
  stars = get("stars", []),
  mode = "docs",
  id = 0,
  hits = [],
  filter = "",
  term = "",
  worker,
  controller,
  status = "";
const t = (es, en) => (lang === "es" ? es : en);
const box = $("#results"),
  input = $("input");
function labels() {
  return {
    api: "Backend & API",
    ui: "Frontend",
    ops: "DevOps",
    data: t("Datos", "Data"),
    db: t("Bases de datos", "Databases"),
    ai: t("Inteligencia artificial", "Artificial intelligence"),
    test: "Testing",
    github: "GitHub",
  };
}
function paint() {
  document.documentElement.lang = lang;
  $("#saved").replaceChildren(
    icon(Bookmark),
    el(
      "span",
      t("Guardados", "Saved") + (stars.length ? " · " + stars.length : ""),
    ),
  );
  $("#saved").ariaLabel = t("Guardados", "Saved");
  $("#saved").setAttribute("aria-pressed", mode === "saved");
  $("#locale").replaceChildren(icon(Languages), t("EN", "ES"));
  $("#code").replaceChildren(icon(Github, 21));
  $("h1").textContent = t("¿Qué querés construir?", "What will you build?");
  $("#hero p").textContent = t(
    "Encontrá herramientas, documentación y repositorios con IA.",
    "Find developer tools, documentation and repositories with AI.",
  );
  $("#lens").replaceChildren(icon(Search, 23));
  input.placeholder = t(
    "Buscá por tarea o tecnología",
    "Search by task or technology",
  );
  input.ariaLabel = input.placeholder;
  $("#submit").replaceChildren(
    el("span", t("Buscar", "Search")),
    icon(ArrowRight, 21),
  );
  $("#submit").ariaLabel = t("Buscar", "Search");
  $("#modes").replaceChildren(
    ...["docs", "github"].map((m, i) =>
      button(
        i ? "GitHub" : t("Documentación", "Documentation"),
        () => {
          mode = m;
          term = input.value.trim();
          search();
        },
        i ? Github : BookOpen,
        m === mode,
      ),
    ),
  );
  const examples =
    mode === "github"
      ? ["fastapi", "pandas", "ollama"]
      : [
          t("API con Python", "Python API"),
          t("Analizar CSV", "Analyze CSV"),
          t("Modelos locales", "Local models"),
        ];
  $("#examples").replaceChildren(
    ...examples.map((v, i) =>
      button(
        v,
        () => {
          input.value = v;
          submit();
        },
        [CodeXml, ChartColumn, Brain][i],
      ),
    ),
  );
  $("#about").replaceChildren(
    icon(Info, 16),
    t("Cómo funciona", "How it works"),
  );
  $("#close").replaceChildren(icon(X));
  $("#close").ariaLabel = t("Cerrar", "Close");
  $("dialog h2").textContent = $("#about").textContent;
  $("dialog p").textContent = t(
    "En Documentación, Python busca en 43 fichas bilingües desde tu navegador. BM25 mide las coincidencias y un clasificador bayesiano aprende el tema de cada ficha para ajustar el orden. En GitHub, tu consulta se envía a la API pública y se usa el orden de GitHub. Los guardados quedan en este navegador. Cada ficha guardada suma un 5 % al peso de su tema en futuras búsquedas, hasta un 15 %.",
    "Documentation searches 43 bilingual records locally in Python. BM25 measures word matches and a trained Naive Bayes topic classifier adjusts the ranking. GitHub mode sends your query to the public GitHub API and uses its ranking. Bookmarks stay in this browser. Each saved record boosts its topic by 5% in future searches, up to 15%.",
  );
  document.body.classList.toggle("active", !!term || mode === "saved");
  render();
}
function render() {
  box.replaceChildren();
  if (!term && mode !== "saved") return;
  if (status) {
    box.append(
      el(
        "p",
        status === "loading"
          ? t("Buscando…", "Searching…")
          : status === "github"
            ? t(
                "GitHub no respondió o alcanzaste el límite de consultas. Probá de nuevo en un minuto.",
                "GitHub is unavailable or rate limited. Try again in a minute.",
              )
            : t(
                "No se pudo iniciar Python. Recargá la página para reintentar.",
                "Python could not start. Reload to retry.",
              ),
      ),
    );
    return;
  }
  const all = mode === "saved" ? stars : hits;
  if (!all.some((h) => h.topic === filter)) filter = "";
  const items = all.filter((h) => !filter || h.topic === filter);
  const top = el("div");
  top.className = "top";
  top.append(
    el(
      "h2",
      (mode === "saved"
        ? t("Guardados", "Saved")
        : t("Resultados", "Results")) +
        " · " +
        items.length,
    ),
  );
  const topics = [...new Set(all.map((h) => h.topic))];
  if (topics.length > 1) {
    const select = el("select");
    select.ariaLabel = t("Filtrar por tema", "Filter by topic");
    for (const key of ["", ...topics]) {
      const opt = el(
        "option",
        labels()[key] || t("Todos los temas", "All topics"),
      );
      opt.value = key;
      select.append(opt);
    }
    select.value = filter;
    select.onchange = () => {
      filter = select.value;
      render();
    };
    top.append(select);
  }
  box.append(top);
  if (!items.length)
    box.append(
      el(
        "p",
        mode === "saved"
          ? t(
              "Usá el marcador de un resultado para guardarlo acá.",
              "Bookmark a result to keep it here.",
            )
          : t(
              "Sin coincidencias. Probá otra palabra o cambiá de fuente.",
              "No matches. Try a different term or source.",
            ),
      ),
    );
  items.forEach((h, i) => {
    const row = el("div");
    row.className = "row";
    const a = el("a", h.title);
    a.href = h.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.append(icon(ArrowUpRight));
    const active = stars.some((s) => s.url === h.url);
    const b = button(
      "",
      () => {
        stars = active ? stars.filter((s) => s.url !== h.url) : [h, ...stars];
        save("stars", stars);
        paint();
        (box.querySelectorAll("article button")[i] || $("#saved")).focus({
          preventScroll: true,
        });
      },
      Bookmark,
      active,
    );
    b.title = b.ariaLabel =
      (active ? t("Quitar", "Remove") : t("Guardar", "Save")) + " " + h.title;
    if (active) b.firstChild.setAttribute("fill", "currentColor");
    row.append(a, b);
    const article = el("article");
    const info = el(
      "small",
      labels()[h.topic] +
        "  ·  " +
        (h.topic === "github"
          ? [h.language, h.stars + " stars"].filter(Boolean).join(" · ")
          : new URL(h.url).hostname),
    );
    article.append(info, row, el("p", h[lang]));
    if (h.terms && mode !== "saved")
      article.append(
        el(
          "small",
          t("Coincide con ", "Matches ") +
            h.terms.join(" · ") +
            (h.boost
              ? t(" · Afinidad con guardados +", " · Saved topic boost +") +
                h.boost +
                "%"
              : ""),
        ),
      );
    box.append(article);
  });
}
async function search() {
  const request = ++id;
  controller?.abort();
  hits = [];
  filter = "";
  status = term ? "loading" : "";
  paint();
  if (!term) return;
  if (mode === "docs") {
    if (!worker) {
      worker = new Worker("./search.js");
      worker.onmessage = ({ data }) => {
        if (data.id === id) {
          hits = data.hits || [];
          status = data.error ? "error" : "";
          render();
        }
      };
      worker.onerror = () => {
        if (mode === "docs") {
          status = "error";
          render();
        }
      };
    }
    worker.postMessage({ id, q: term, topics: stars.map((h) => h.topic) });
    return;
  }
  controller = new AbortController();
  const timer = setTimeout(() => {
    if (request === id) controller.abort();
  }, 15000);
  try {
    const res = await fetch(
      "https://api.github.com/search/repositories?per_page=20&q=" +
        encodeURIComponent(term),
      { signal: controller.signal },
    );
    if (!res.ok) throw Error();
    const data = await res.json();
    if (request !== id) return;
    hits = data.items.map((r) => ({
      title: r.full_name,
      url: "https://github.com/" + r.full_name,
      topic: "github",
      es: r.description || "",
      en: r.description || "",
      language: r.language,
      stars: r.stargazers_count,
    }));
    status = "";
  } catch {
    if (request === id) status = "github";
  } finally {
    clearTimeout(timer);
  }
  render();
}
function submit() {
  term = input.value.trim();
  if (mode === "saved") mode = "docs";
  search();
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  submit();
};
$("#locale").onclick = () => {
  lang = t("en", "es");
  save("lang", lang);
  paint();
};
$("#about").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
function navigate(m) {
  mode = m;
  term = input.value = "";
  search();
}
$("#home").onclick = () => navigate("docs");
$("#saved").onclick = () => navigate(mode === "saved" ? "docs" : "saved");
input.addEventListener("search", () => {
  if (!input.value) navigate(mode);
});
paint();
