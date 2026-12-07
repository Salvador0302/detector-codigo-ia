# ¿Lo escribió una persona o una IA? Un revisor híbrido de código fuente

Laboratorio del curso **SI806 Desarrollo Adaptativo e Integración de Software** (UNI FIIS, 2026).
Autor: Salvador Jhou Barrionuevo Gutiérrez (20220392J).

**Artículo web:** https://salvador0302.github.io/detector-codigo-ia/

Herramienta que, ante cualquier programa, responde tres preguntas: ¿fue generado con IA?, ¿qué errores tiene? y ¿qué malas prácticas contiene y con qué se reemplazan?

## Cómo funciona

1. **Capa 0, reglas** (`analyzer.js`). Analizador estático en JavaScript que corre en el navegador, sin IA. Da señales de autoría, errores probables y malas prácticas con número de línea.
2. **Cadena de 3 prompts** (`prompts/`). Prompt 1: autoría con confianza y evidencia. Prompt 2: errores, cada uno con la entrada que lo dispara. Prompt 3: malas prácticas, antes y después, semáforo y código refactorizado.
3. **Revisión humana.** La persona acepta o descarta cada hallazgo.

## Estructura

| Carpeta | Contenido |
|---|---|
| `index.html`, `app.js`, `analyzer.js` | El artículo web y la herramienta |
| `prompts/` | Texto completo de los 3 prompts |
| `casos-curso/` | Los 8 casos de prueba del curso (C1–C5 del JDK, C6–C8 preparados) |
| `demo/` | Salida real de la cadena para el caso «Suma con límite» |
| `corpus/humano/` | 26 programas de TheAlgorithms (Java commit `ea12311`, Python commit `cb0a548`, mayo de 2021) |
| `corpus/ia/` | 26 programas para las mismas tareas, generados con IA |
| `evaluacion/` | Scripts, huella SHA-256 de las reglas congeladas, clave y resultados de la evaluación ciega |

## Reproducir la evaluación de las reglas

```bash
cd evaluacion
(cd .. && sha256sum -c evaluacion/analyzer_v1_freeze.sha256)   # verifica que analyzer.js no cambió
node eval.js                            # métricas de la capa 0 sobre los 52 programas
node dev.js                             # resultados sobre los 8 casos del curso
```

## Resultados principales

| Método | AUC | Aciertos |
|---|---|---|
| Capa 0, reglas de estilo | 0.57 | Marcó como IA a 20 de 26 programas humanos |
| Prompt 1 a ciegas | 1.00 | 52 de 52 (con salvedades: ver sección 7 del artículo) |

En los 8 casos del curso, la capa 0 encontró los 11 errores verificados con `javac` o ejecución.

## Licencias

El código de `corpus/humano/` pertenece a sus autores en [TheAlgorithms](https://github.com/TheAlgorithms) y se distribuye bajo la licencia MIT de esos repositorios. Se incluye solo con fines de evaluación académica.
