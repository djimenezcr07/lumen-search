# Lumen Search

[Probar el buscador](https://djimenezcr07.github.io/lumen-search/) · [English](README.md)

Buscá herramientas según la tarea que querés resolver. Probá **API con Python**, **analizar CSV** o **modelos locales**. Guardá una ficha y repetí la búsqueda para ver el efecto en el orden.

[![Interfaz de Lumen Search](preview.webp)](https://djimenezcr07.github.io/lumen-search/)

## Cómo funciona

- **Documentación** ejecuta [el motor Python](engine.py) en un proceso de trabajo del navegador mediante Pyodide. Busca en 43 fichas bilingües con enlaces a recursos oficiales. Indexa los resúmenes y las etiquetas. La primera búsqueda descarga Python y puede tardar unos segundos.
- **Orden de resultados** combina BM25, cobertura de términos y un clasificador bayesiano multinomial entrenado con el catálogo al iniciar. Normaliza tildes e intenta corregir palabras desconocidas. Cada ficha guardada suma un 5 % al peso de su tema en las siguientes búsquedas, hasta un 15 %. Quitá los marcadores para revertir el ajuste.
- **GitHub** envía la consulta a la API pública y muestra hasta 20 repositorios en el orden de GitHub, sujeto a sus límites. Cambiar de fuente con texto en el campo ejecuta la búsqueda. Los marcadores y el idioma se guardan en el navegador.
- **Alcance** centrado en herramientas de programación. El catálogo es pequeño y la selección es manual. Las consultas con términos nuevos pueden devolver resultados poco relevantes o vacíos.

## Terminal

Usá Python 3.10 o posterior. Desde la raíz del repositorio ejecutá estos comandos sin instalar paquetes adicionales.

```sh
python lumen.py "API con Python"
python lumen.py "modelos locales" --json
python -m unittest -v
```

Para usar tus propios datos indicá `--catalog archivo.tsv`. Seguí el formato de [catalog.tsv](catalog.tsv) en UTF-8 sin encabezados. Las seis columnas son título, tema, URL, palabras clave, resumen en español y resumen en inglés. La terminal usa el orden base sin las preferencias del navegador.

Para comparar resultados con un modelo generativo opcional ejecutá `python lumen.py "API Python" --model NOMBRE_DEL_MODELO` con Ollama local activo y el modelo instalado. Lumen envía la consulta y hasta cinco resúmenes al puerto local 11434. Verificá las respuestas con los enlaces. La demo pública funciona sin Ollama.

## Desarrollo web

Con Node 24 y Python instalados, ejecutá `npm ci`, `npm run build` y `python -m http.server 8000 --directory dist`. Abrí [localhost](http://localhost:8000). Repetí la compilación tras cada edición. GitHub Actions prueba el motor antes de publicar en Pages.

[MIT](LICENSE) · Danny Jiménez Palma · [Pyodide](https://github.com/pyodide/pyodide/tree/0.27.7) · [Lucide](public/lucide-LICENSE.txt) · [Manrope](public/manrope-LICENSE.txt)
