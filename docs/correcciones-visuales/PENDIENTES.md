# Pendientes de las correcciones visuales

Diferencias que no se cierran en la fase en que aparecen, con su causa. Se revisan en cada puerta de fase.

## Fase 01 · Base (cerrada con estos pendientes)

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 01-1 | Frase central del pie (ficha 40). | Falta el copy. Decisión D9. | Copy de los fundadores. |
| 01-2 | Botón "guardadas" (marcador) de la cabecera (ficha 01, fila 1). | No hay destino: las empresas seguidas se ven en el perfil, pero no hay lista de guardadas. | Fase 07 (oportunidades guardadas) o decisión de producto. |
| 01-3 | Buscador en la cabecera de talento. | `AppShell` no pasa `search` a la cabecera. La ficha 05 pide búsqueda global para miembros. | Fase 02, tarea 02.4. |
| 01-4 | Enlace "Ayuda" del menú personal (ficha 06). | Resuelto en D5: `/ayuda` existe como pantalla "En proceso". | Fase 07, tarea 07.8 (contenido real). |
| 01-5 | Fila móvil desplazable de navegación (ficha 07). Hoy, menú plegable. | `DEC-007` y `DEC-036`. | Fase 02, tarea 02.6 (cambia DEC-007). |
| 01-6 | Ejemplo de notificaciones y datos de demo sin modelo real. | Decisión D11. | Backend (BE-XXX de notificaciones). |
| 01-7 | Medidas de 1440 px no comparadas a escala real. | El panel del navegador mide ~1067 px: a 1440 la captura se corta. Se verificó en 1024 y 390 px, y el DOM a 1440. | Captura a 1440 con Playwright (decisión D8, rama aparte antes de la fase 02). |
| 01-8 | Retorno del foco al cerrar una ventana con teclado no probado en navegador real. | La prueba por JavaScript no tiene foco previo. | Prueba de teclado en la puerta de fase. |
| 01-9 | H1 móvil de 29 px. | La regla de móvil va en cada página, no en el DS. | Fases 02–07 (cada página). |
| 01-10 | Modo oscuro sin revisión visual completa. | Se revisó la paleta por contraste, no todas las pantallas. | Puerta de fase 01 (claro y oscuro). |
| 01-11 | Tarjeta del directorio con `radius-lg` (13 px). Debe ser 12 px (`radius-directory`). | `CompanyCard` del DS. | Fase 02, tarea 02.5. |

## Contraste (decisión D3, a reportar a los fundadores)

Ver `DS_CAMBIOS.md` §4. Valores de la referencia que no cumplen `CLAUDE.md`: muted, teal como texto, borde de control. Los fundadores deciden si quieren la fidelidad exacta.

## Fases siguientes (no empezadas)

Ver el plan en `PLAN.md`. Las fases 02 a 07 se ejecutan en sus ramas, en ese orden.

## Fase 02 · Bienvenida y directorio

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 02-1 | El directorio tiene 10 empresas; la referencia muestra 19. | El catálogo de datos solo tiene 10 fichas. Las 17 marcas entran en la fase 03. | Fase 03 (registro de las 17 marcas). **Cerrado el 2026-11-28:** el directorio lista 27 fichas publicadas (10 genéricas y 17 marcas). |
| 02-2 | Las tarjetas usan degradado de marca en la portada, no fotos por marca. | Sin archivos oficiales (D7). El placeholder es el degradado del DS. | Assets de marca (seed). |
| 02-3 | Sin insignia de coincidencia ("95 % match · ejemplo"). | No hay dato de coincidencia; no se crea ninguna fórmula (regla de la guía). | No aplica. |
| 02-4 | Etiqueta de cifras a 7 px (ficha 04). | Es la medida de la referencia. Es muy pequeña para leer en móvil. | Decisión de fundadores: 7 px o 9 px. |
| 02-5 | Portada sin estadísticas, pilares, carrusel de marcas ni bloque final de CTA. | No aparecen en la referencia (ficha 02 y 40). Se quitaron para seguir su orden. | Si los fundadores quieren conservarlos. |
| 02-6 | Cierre editorial en la portada, no debajo del directorio de `/companies`. | La referencia lo pone al final de la bienvenida (ficha 40). | No aplica. |
| 02-7 | Sin escala de la foto al pasar el ratón (ficha 04). | CLAUDE.md prohíbe escalar. Se mantiene la elevación de 4 px. | Decisión de fundadores si quieren la escala. |
| 02-8 | Los filtros solo funcionan en `/companies`, no en la portada. | La portada no tiene URL de filtros. | Fase 03 o decisión de producto. |
| 02-9 | Sectores del directorio = categorías del catálogo (ficha 05 pide adaptarlas). | El catálogo no tiene Banca, Editorial, etc. | Catálogo real. |
| 02-10 | Verificado: columnas 4/3/3/2/1 en 1700/1200/1000/800/500 px; sin desbordamiento a 390 px. | Medido con Playwright (ver `scripts/`). | Cerrado. |

---

# Estado a 2026-11-28 · fases 03 a 07 y bloques F y G (construidos en demo)

Los lotes se construyeron sin ejecutar `dev` ni `build` (los ejecuta la puerta; hoy hay además `npm run smoke`). Antes de cerrar cualquier fase hay que pasar la puerta
completa y revisar a mano. Los pendientes de backend están en [`BACKEND_INTEGRATION_PLAN.md`](../frontend/BACKEND_INTEGRATION_PLAN.md).

## Puerta y entorno

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| P-1 | `npm run build` compila y genera las 33 páginas, pero termina con código 1 por `SecurityFatalError`: Next.js 16.4.2 tiene un aviso de vulnerabilidad conocida (y `npm audit` reporta 1 moderada). | No se ejecutó ninguna actualización de Next: es decisión del usuario. En la puerta 1 el reintento completó con el aviso como advertencia; la puerta 1 bis falló. | Decisión del usuario: actualizar Next.js o decidir si ese chequeo bloquea el build. |
| P-2 | **Cerrado el 2026-11-28.** Desborde horizontal de `/admin` a 390 px (el avatar llegaba a 392-393 px). | Cabecera compartida del espacio Admin. | Corregido; `npm run smoke` lo comprueba a 390, 768 y 1440 px. |
| P-3 | **Cerrado el 2026-11-28.** `adminNav` con sus 11 ítems en `live` (ver F-1) y smoke con la sesión `elena` y `none`. | `lib/routes.ts` y `scripts/smoke-routes.json`. | Hecho. |
| P-4 | Verificación visual en 1440, 768 y 390 px, claro y oscuro, con teclado. | Ningún lote la hizo: el smoke de la puerta no comprueba textos ni apariencia. | Puerta de cada fase y pasada visual manual. Las rutas de prueba están en los informes de cada lote. |
| P-5 | `docs/frontend/PRODUCT.md`, citado por el lote de Admin G, no existe. | El archivo está en la raíz (`PRODUCT.md`, DEC-044). | Corregir la referencia. |

## Fase 03 · 17 fichas corporativas

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 03-1 | Logos y portadas reales de las 17 marcas (no hay `public/brand`). | Sin archivos oficiales (D7). Placeholders de `logo()` con color base e iniciales (`TODO(seed)`). | Assets de marca y permiso de uso. |
| 03-2 | Fotografías de portada y overlay de marca. | Sin archivos de foto; las cabeceras usan el color base. Con foto: `Photo overlay="hero"` y comprobar 4,5:1 sobre la imagen. | Assets de marca. |
| 03-3 | Bloque "Cierre" de Santander, Heineken, IBM y otras. | `CompanyBlockKind` no lo modela. | Decisión de producto (D5): mostrar "Próximamente" u omitir. |
| 03-4 | Grados y másteres de Garrigues con enlace externo. | El dato no trae URL real; queda "Próximamente". | Dato real. |
| 03-5 | Registrar la excepción de paletas por marca (DEC-061) y la sustitución de DEC-031 por DEC-060. | DEC-061 permite hex solo en `data/fixtures/brands.ts`. | `DS_CAMBIOS.md` (DECISIONS ya lo recoge). |
| 03-6 | Tabla de orden real de bloques frente al menú local de cada ficha (ficha 10). | Sin documentar. | Este archivo o SCREENS. |

## Fase 04 · Certificaciones, aula y evaluación

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 04-1 | D5: modelo de inscripción y progreso. Sin acción de inscribirse, el progreso sale del fixture de ejemplo. | Pregunta abierta de la fase (BE-027). | Decisión de producto. |
| 04-2 | La evaluación la decide el cliente (servidor más sesión). | DEC-047. Hay que mover la regla al servidor antes de producción (BE-028). | Backend. |
| 04-3 | Vídeo, recursos y URLs reales del aula. | El reproductor es placeholder `TODO(seed)`; "Ver recurso" queda deshabilitado. | Contenido real. |
| 04-4 | Autorización del aula por inscripción. | `requireSession` solo lee la cookie demo; `getClassroom` devuelve módulos sin inscripción. | BE-028. |
| 04-5 | Indicador de origen de las credenciales. | Sin él la etiqueta "Ejemplo" del diálogo es fija (DEC-048). | BE-029. |
| 04-6 | `?vista=evaluacion` con progreso incompleto: si luego se completan los bloques en la sesión, el diálogo puede abrirse al completar. | No ocurre con los datos de ejemplo (el curso con credencial ya está completo). | Probar al sembrar más cursos. |

## Fase 05 · Challenges y miniproyectos

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 05-1 | Hero de challenge con el color corporativo de la empresa (ficha 17). | `CompanyRefVM` no trae `brand`; el hero usa la superficie navy. | Añadir `brand` a la referencia de empresa (modelo y servicio de empresas). |
| 05-2 | CTA navy en la tarjeta de miniproyecto (ficha 19). | Seis CTA navy en una vista rompen "un primario navy por vista" de `CLAUDE.md`; hoy es `secondary`. | Decisión de diseño: cuál prevalece. |
| 05-3 | Vista de actividad de miniproyectos. | No hay ruta ni modelo; "Continuar proyecto" enlaza a `#briefing`. | Producto. |

## Fase 06 · Mi panel, perfil y credenciales

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 06-1 | BEWAY Score y ranking sin cifras (forma rotulada "Ejemplo"). | No hay algoritmo ni fuente (BE-059). | Producto y backend. |
| 06-2 | Subida de vídeo pitch deshabilitada ("Próximamente"). | Sin almacenamiento (BE-056). | Backend. |
| 06-3 | Adjunto real del CV deshabilitado. | Sin modelo de archivo (BE-057). | Backend. |
| 06-4 | Validated Skills y Proof of Work son ejemplos rotulados; "Ver evidencia" deshabilitado. | Sin modelo de validación ni de evidencias (BE-058). | Backend. |
| 06-5 | Eventos de fixture y actividad sin candidaturas. | Sin calendario ni fuente de candidaturas (BE-060). | Backend. |
| 06-6 | Universidad aparece dos veces en la pantalla de perfil. | DEC-070: identidad y primera formación leen el mismo dato. | Decisión de producto. |
| 06-7 | Eyebrows (MI PANEL, MI PERFIL Y CV) y anillo de progreso de ejemplo. | La guía de craft los prohíbe y la ficha los pide (DEC-055). | Decisión de los fundadores. |

## Fase 07 · Oportunidades, encuestas, acceso y ayuda

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| 07-1 | Selector de CV en la candidatura (ficha 29). | No existe el CV como entidad (BE-057); la pantalla ofrece revisar el perfil. | Backend y producto. |
| 07-2 | Texto de la casilla de autoría. | Pendiente de los fundadores (D9); marcado `TODO(seed)` en `ApplicationFlow`. | Copy. |
| 07-3 | Foto de empresa en la cabecera de oportunidad (ficha 28). | `CompanyRefVM` no trae `cover`. | Assets y modelo. |
| 07-4 | Contenedor de 1.160 px en oportunidades frente a 1.100 px en el resto de catálogos. | La ficha pide 1.160. | Decisión de diseño. |
| 07-5 | Enlace "Mi progreso" en la galería de encuestas (ficha 31). | No hay ruta ni modelo de progreso (DEC-004). | Producto. |
| 07-6 | Tarjeta de encuesta a 13 px (la ficha pide 12) y título de pregunta a 26 px (la ficha, 25). | Se mantienen los tokens. | Decisión de los fundadores o ajuste del token. |
| 07-7 | Ayuda por pregunta con texto de relleno. | `TODO(seed)`; el copy real es de los fundadores (D9). | Copy. |
| 07-8 | Login con validación y errores reales. | `signInAs` acepta cualquier correo y contraseña (BE-042, DEC-050). | Backend. |
| 07-9 | Sección "Objetivos" del onboarding (ficha 36). | No hay catálogo de objetivos; las áreas Banca, Editorial, etc. cambiarían la elegibilidad de encuestas. | Catálogo real. |
| 07-10 | Estado "Explorar mi espacio" al cerrar el onboarding. | Pediría sesión sin proceso completo; hoy "Ver mi perfil" y "Seguir editando". | Producto. |
| 07-11 | Textos de privacidad y términos definitivos. | Borrador pendiente de revisión legal. | Legal (LEGAL_REQUESTS). |
| 07-12 | Botón que entra como Lucía tras el alta simulada. | D11: decisión de producto. | Producto. |
| 07-13 | Pie (`SiteFooter`): enlaces a Privacidad y Ayuda y acceso Tecnología. | El lote de acceso no lo editó; por comprobar. | Revisión del pie. |

## Bloque G · Comunidad y mensajería

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| G-1 | El contador de respuestas de la lista no suma las de la sesión (2 en la lista, 3 en el hilo tras responder). | La lista es de servidor y `sessionStorage` solo existe en el navegador. | BE-052. |
| G-2 | Abrir una conversación no quita el no leído. | Falta la operación de marcar como leída (BE-074). | Backend. |
| G-3 | Reglas de la comunidad como texto fijo, sin moderación real. | DEC-068. | BE-053 y BE-065. |
| G-4 | `getCommunityTopics` se llama dos veces en la página (total y filtrado). | Mejora menor de rendimiento. | Al conectar el backend. |

## Bloques F y G · Admin CLH

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| F-1 | **Cerrado el 2026-11-28.** `adminNav` tiene 11 ítems `live` (Inicio, Empresas, Revisiones, Encuestas, Cursos, Usuarios, Challenges, Oportunidades, Comunidad, Claiming, Reportes). | `lib/routes.ts`. | Hecho. |
| F-2 | La ficha no enlaza a su auditoría (`/admin/companies/[id]/audit`). | `CompanyEditor` es de F-03. | Retoque de `CompanyEditor`. |
| F-3 | Ocultar un reto, una oportunidad o una respuesta no retira nada del catálogo ni del hilo públicos. | `challenges.ts`, `opportunities.ts` y `community.ts` no leen la moderación (DEC-075). | BE-064 y BE-065. |
| F-4 | Lectura de fichas de Admin desde el fixture, sin pasar por `services/companies.ts`. | El servicio público solo exporta publicadas. | BE-016. |
| F-5 | Slug y portada de curso no editables; el contenido de las lecciones no se edita; exportar resultados de encuesta (LATER) y vista previa de curso. | Fuera de la especificación de F-05 y F-06. | Backend (BE-020) y producto. |
| F-6 | Auditoría de escrituras y conflicto de edición concurrente. | Sin backend (BE-003, BE-016). | Backend. |

## Company Portal

Hecho en demo el 2026-11-28 (`/company/*`, cuenta Elena, BE-068…BE-073, DEC-077…DEC-080). Pendiente: analítica, embajadores, propuestas y candidaturas son ejemplo rotulado (DEC-079) hasta que haya backend; revisión visual manual en claro y oscuro sin hacer (P-4).


## Tras la fusión con `main` (2026-11-28)

| # | Pendiente | Causa | Dónde se cierra |
|---|---|---|---|
| M-1 | Las 17 fichas no usan el seed de `main` (`data/seed/companies.content.v2.json`, adaptador `lib/seed/`): conservan los fixtures de esta rama. | Se eligieron las versiones de esta rama al fusionar. | Conectar `lib/services/companies.ts` y `data/fixtures/brands.ts` al adaptador del seed (ver `docs/frontend/SEED_EMPRESAS.md`). |
| M-2 | Numeración DEC-046..063 duplicada entre esta rama y `main`. | Dos líneas de trabajo paralelas. | Renumerar las de `main` si se prefiere; hoy conviven con el prefijo `main:`. |
| M-3 | Prueba de humo completa no repetida tras la fusión. | Tiempo. | `npm run smoke` con el servidor de producción. |
