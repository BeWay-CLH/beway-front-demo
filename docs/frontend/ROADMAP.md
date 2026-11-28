# Roadmap y tablero de ejecución

Sin fechas (decisión 16 del brief): se avanza por dependencias. Cada ticket cumple la
[Definition of Done](README.md#definition-of-done) además de sus criterios propios.

## Dependencias

```text
A  Shells, navegación, 404 ──────────┬──────────────┬───────────────┐
   (hecho)                           │              │               │
                                     ▼              ▼               ▼
B  Auth, onboarding, perfil   C  Empresas      E  Encuestas y cursos (prioridad alta)
   │                             │                │
   └──────────────┬──────────────┘                │
                  ▼                               │
D  Dashboard Talent compuesto ◄───────────────────┘  (E-09 añade sus módulos)
                  │
F  Admin mínimo: F-02…F-04 dependen de C-01 · F-05/F-06 dependen de E-01/E-04
                  │
G  Oportunidades, retos, Company Portal, comunidad, mensajería (al final)
```

**Orden acordado:** A → B → C → D → E → F → G (DEC-014). B y C no dependen entre sí y pueden solaparse.

**Estado a 2026-11-28:** A–G construidos en demo (fases 03–07 de la corrección visual incluidas); el Company Portal (G-05) también está hecho en demo.
Lo que viene es la integración con el backend: [BACKEND_INTEGRATION_PLAN.md](BACKEND_INTEGRATION_PLAN.md).

## Prioridades

| Prioridad | Bloques | Motivo |
|---|---|---|
| P0 | A | Base de todo; hecho |
| P1 | B, C, E | Alta, perfil y empresas son el núcleo; E es prioridad de negocio alta |
| P2 | D, F (F-01…F-04) | Componen o gestionan lo anterior |
| P3 | F-05, F-06 | Gestión CLH de encuestas y cursos, tras sus modelos |
| P4 | G | Explícitamente posterior; construido en demo el 2026-11-28 (incluido el Company Portal) |

---

## A · Shells, navegación y 404 — hecho

| ID | Ticket | Estado |
|---|---|---|
| A-01 | Route groups `(public)`, `(auth)`; layout raíz sin cabecera | Hecho |
| A-02 | `TalentShell`, `AdminShell`, `AuthShell`, `ShellNav`, `MobileMenu` | Hecho |
| A-03 | `lib/routes.ts` con `live/planned`; menús solo con rutas vivas | Hecho |
| A-04 | Redirecciones `/talent`, `/admin`, `/talent/companies`, `/empresas`, `/registro` | Hecho |
| A-05 | 404 global, de Talent y de Admin (`[...missing]`); `error.tsx` por espacio | Hecho |
| A-06 | Sesión simulada y guards por rol (`lib/session.ts`) | Hecho |
| A-07 | Landing en móvil: sin scroll horizontal a 390 px | Hecho: la bienvenida ya no pinta `StatStrip` |
| A-08 | Landing: cifras desde un servicio y copy coherente con la privacidad | Hecho por supresión: la bienvenida no muestra cifras (`homeStats` solo queda en la guía de estilo) |
| A-09 | Cabecera única en todos los espacios, Admin con navegación superior y `DemoBar` (DEC-013) | Hecho |
| A-10 | La cabecera sigue a quien mira: grupo `(shared)` para `/companies`, `/companies/[slug]` y `/u/[username]` (DEC-030) | Hecho |

**A-07 · criterios:** sin scroll horizontal a 360 px; el StatStrip se apila o pasa a 2×2; si `StatStrip` no lo permite,
petición al design system (DEC-007).

**A-08 · criterios:** las cifras de `homeStats` son inventadas (OI-003). Se crea `getPublicStats()` en `lib/services/`
con `PublicStatsVM` y el fixture marcado como ejemplo; cuando exista BE-024 se conecta. Si una cifra no llega, la tarjeta
no se pinta (nunca un número de relleno). Se revisan "Perfiles verificados" y "Tus cambios ya son visibles para las
empresas", que contradicen el perfil privado por defecto (DEC-012).

---

## B · Auth, onboarding, perfil y settings

**Estado (2026-10-22): hecho en modo demo.** Todos los tickets B-01…B-09 están construidos y verificados en navegador
(escritorio, móvil y oscuro). Las escrituras son simulaciones. Pendiente de backend: BE-001, BE-002, BE-004…BE-007,
BE-022, BE-023. Pendiente de legal: LQ-02, LQ-04, LQ-08 y los textos de `/privacy` y `/terms`.
Diseño y criterios de app screens: [DESIGN.md](DESIGN.md).


| ID | Ticket | Depende | BE |
|---|---|---|---|
| B-01 | `/signup` en pasos: cuenta → verificación de correo (estado). "Busco talento" ya está desactivada (DEC-022) | A | BE-002 |
| B-02 | `/login` + `proxy.ts` con redirección optimista a `/login?next=` | A | BE-001, BE-002 |
| B-03 | Crear `lib/models/`, `lib/services/` y fixtures de usuarios y perfiles | A | — |
| B-04 | `/talent/onboarding` con `StepNav` (4 pasos) | B-01, B-03 | BE-004 |
| B-05 | `/talent/profile/edit` | B-03 | BE-006 |
| B-06 | `/u/[username]` (público, privado, inexistente) + `/talent/profile` → propio | B-03 | BE-005 |
| B-07 | `/talent/settings`: cuenta, privacidad, cerrar sesión | B-03 | BE-007 |
| B-08 | `/privacy`, `/terms`, `/contact` + enlazar en el pie | A | BE-022 |
| B-09 | `/forgot-password` | B-02 | BE-023 |

Criterios comunes:
- Validación en cliente con mensajes en `Field error`; los mismos campos y reglas se listan en BE-XXX.
- Enviar nunca muestra "Cuenta creada": muestra "Simulación" y avanza al siguiente estado visual.
- Visibilidad por defecto `private` en el onboarding y en settings.
- **B-02:** al existir `/login`, se reactiva "Iniciar sesión" en `SiteHeader` y los guards pasan de `signed-out` a redirección.
- **B-06:** el perfil privado no filtra **ningún** dato (ni nombre ni avatar) en HTML, metadatos ni `<title>`; `robots: noindex`.
- **B-07:** cambiar visibilidad muestra una vista previa de lo que verán terceros.

---

## C · Catálogo y ficha de empresa

**Estado (2026-10-22): hecho en modo demo.** C-01…C-05 construidos y verificados en Chrome (escritorio, 768 y 390 px, claro y
oscuro) y en el build de producción. Las escrituras son simulaciones. Pendiente de backend: BE-008, BE-009, BE-025.
Pendiente de legal: L-20, L-21 y LQ-06 (los textos de la ficha son provisionales). Pendiente de producto: OI-019 (ficha de CLH)
y OI-020 (dominio para la URL canónica). Decisiones: DEC-030, DEC-031, DEC-032.

| ID | Ticket | Depende | BE | Estado |
|---|---|---|---|---|
| C-01 | `CompanyCardVM`, `CompanyDetailVM`, servicio y fixture con slug, módulos, fuentes y `lastReviewedAt` | A | BE-008, BE-009 | Hecho |
| C-02 | `/companies/[slug]` modular: cabecera, módulos, fuentes, aviso de desactualización, 404 | C-01 | BE-009 | Hecho |
| C-03 | `/companies`: el CTA de `CompanyCard` navega a la ficha; filtros y búsqueda en la URL | C-02 | BE-008 | Hecho |
| C-04 | Fichas no publicadas devuelven 404 en público (fixture con una ficha en borrador) | C-01 | BE-009 | Hecho |
| C-05 | Seguir / dejar de seguir empresa en la ficha (simulado) y "Empresas que sigues" en el perfil propio | C-02, B-03 | BE-025 | Hecho |

Criterios:
- Los módulos vacíos no se pintan; una ficha sin módulos muestra `PageState empty` dentro de la ficha.
- Aviso de desactualización con `Alert tone="warning"` y fecha concreta si `lastReviewedAt` supera 180 días (DEC-020).
- Cada dato con fuente la muestra; nada de auditoría interna en público (decisión 13).
- Sin cifras inventadas: los números del fixture se marcan como ejemplo en el propio fixture.
- Desviaciones respecto al plan: las fuentes no son un módulo sino una pestaña aparte (DEC-031); `data/mock.ts` ya no existe
  (X-06 hecho); `/talent/dashboard` y el panel de Admin leen de `lib/services/companies.ts`.
- Estados de prueba en el fixture: Vialink desactualizada, Trazo sin módulos, Kairos Edu sin Cultura, Brisa Salud en borrador
  (404 en público), CLH como empresa publicadora, Marcos sin empresas seguidas.

---

## D · Dashboard Talent

**Estado (2026-10-23): hecho en modo demo.** D-01 construido y verificado en Chrome (1280, 768 y 390 px, claro y oscuro) y en
el build de producción. Todo se lee de fixtures a través de `lib/services/dashboard.ts`. Pendiente de backend: BE-021 (y
BE-005, BE-008 y BE-025 de los que se compone). Pendiente de producto: OI-021. Decisión: DEC-033.

| ID | Ticket | Depende | BE | Estado |
|---|---|---|---|---|
| D-01 | Dashboard compuesto: completitud de perfil, empresas sugeridas (sin "matching"), accesos rápidos | B-03, C-01 | BE-021 | Hecho |

Criterios: cada módulo tiene estado vacío propio; sin puntuaciones ni "score" (brief); el único `primary` es el siguiente paso del onboarding.
- El botón `primary` nombra el paso concreto ("Añadir formación") y lleva al apartado del editor (`/talent/profile/edit#formacion`).
  Con el perfil vacío (0 %) es "Empezar mi perfil" y lleva a `/talent/onboarding`. Con el perfil completo no hay `primary`.
- "Qué falta en tu perfil" desaparece con el perfil completo. "Empresas de tus intereses" tiene tres vacíos: sin intereses
  (enlaza al editor), sin fichas publicadas de esos temas y "ya sigues a todas".
- Las empresas salen de las fichas publicadas cuya categoría coincide con un interés, sin las que ya sigues. Sin puntuación ni orden
  por afinidad (decisión 11 del brief).
- Desviaciones respecto al plan: se retiran las cuatro tarjetas de cifras y "Tu cuenta" de la versión básica (no pertenecen a D-01);
  la barra de apartados es un elemento propio (DEC-033). Las secciones del editor ganan `id` para poder enlazarlas.

---

## E · Encuestas y cursos — prioridad de negocio alta

**Estado (2026-10-23): hecho en modo demo.** E-01…E-09 construidos y verificados en Chrome (1280, 768 y 390 px, claro y oscuro) y en
el build de producción; `lint` e `inspect` del skill `taste-skill` sin fallos. Todas las escrituras son simulaciones. Pendiente de
backend: BE-010…BE-015 (y BE-021). Pendiente de legal: L-30…L-33 (textos provisionales), LQ-05, LQ-07, LQ-10. Pendiente de producto:
OI-016, OI-017, OI-022. Decisiones: DEC-034, DEC-035, DEC-036.

| ID | Ticket | Depende | BE | Estado |
|---|---|---|---|---|
| E-01 | Modelos y fixtures de encuestas (abierta, próxima, cerrada, completada, no elegible), publicadas por empresas y por CLH (`cmp-clh`) | A | BE-010, BE-011 | Hecho |
| E-02 | `/talent/surveys`: pestañas Disponibles / Completadas, vacíos, cerradas | E-01 | BE-010 | Hecho |
| E-03 | `/talent/surveys/[slug]`: intro + consentimiento, secciones con progreso, tipos de pregunta, borrador local, revisión, envío simulado, estados cerrada / completada / no elegible / 404 | E-01 | BE-011, BE-012 | Hecho |
| E-04 | Modelos y fixtures de cursos y credenciales | A | BE-013, BE-015 | Hecho |
| E-05 | `/talent/courses`: filtros por formato y estado, vacío | E-04 | BE-013 | Hecho |
| E-06 | `/talent/courses/[slug]`: temario, requisitos, si otorga credencial, interés de inscripción simulado | E-04 | BE-014 | Hecho |
| E-07 | `/talent/credentials`: logros obtenidos, vacío con enlace a cursos | E-04 | BE-015 | Hecho |
| E-08 | Decidir `/programas` (DEC-009): redirigir o retirar | E-05 | — | Hecho: redirige a `/talent/challenges` (DEC-035) |
| E-09 | Módulos de encuestas y cursos en el dashboard | D-01, E-02, E-05 | BE-021 | Hecho |

Criterios:
- **E-03:** navegable solo con teclado; progreso anunciado (`aria-live`); preguntas obligatorias validadas antes de
  avanzar; el borrador se guarda en `sessionStorage` dentro de try/catch; enviar muestra "Simulación: no hemos
  guardado tus respuestas"; al volver, la encuesta aparece como completada solo en esa sesión.
- **E-06:** sin URLs externas inventadas; si el curso no tiene enlace real, el CTA queda en "Me interesa" simulado.
- **E-07:** una credencial nunca se "emite" desde la UI; solo se listan las del fixture.
- Encuestas y cursos activan su ítem en `talentNav` al cerrar E-02 y E-05 (hecho; también Credenciales con E-07).
- Desviaciones respecto al plan: se usan `RadioGroup` y `Checkbox` del DS (en v1.1 ya son inputs nativos accesibles, X-04 resuelto
  para E-03); `Eligibility` pierde `unknown`; el catálogo tiene 7 cursos y no 6; la cabecera de Talent, con seis enlaces, pasa al
  menú plegable por debajo de `lg` (DEC-036); `/talent/certifications` no se crea; las encuestas no elegibles se listan aparte
  ("No son para ti por ahora") y no mezcladas con las disponibles.

---

## F · Admin CLH mínimo

**Estado (2026-11-28): hecho en modo demo.** F-01…F-06 construidos; todas las escrituras son simulaciones (DEC-006). Atajo conocido:
`lib/services/editorial.ts` lee las fichas del fixture porque `services/companies.ts` solo expone las publicadas, y Admin necesita
borradores y archivadas (se sustituye al llegar BE-016). Los ítems de `adminNav` están en `live`. Pendiente de backend: BE-003, BE-016, BE-017, BE-018, BE-019, BE-061, BE-062.

| ID | Ticket | Depende | BE |
|---|---|---|---|
| F-01 | Dashboard con conteos del fixture y accesos a lo construido | Shell hecho; completar tras F-02 | BE-003 · Hecho |
| F-02 | `/admin/companies`: `Table` con estado editorial, búsqueda, filtros, vacío | C-01 | BE-016 · Hecho |
| F-03 | `/admin/companies/[id]/edit`: editor por módulos, borrador, vista previa, enviar a revisión (simulado) | F-02 | BE-016 · Hecho |
| F-04 | `/admin/reviews`: cola con aprobar / pedir cambios (simulado) | F-03 | BE-017 · Hecho |
| F-05 | `/admin/surveys`: listado + editor de encuesta. El editor es un componente de dominio que reutilizará el Company Portal (DEC-016) | E-01 | BE-018, BE-061 · Hecho |
| F-06 | `/admin/courses`: listado + editor de curso | E-04 | BE-019, BE-062 · Hecho |

Criterios: `Table` en escritorio y lista de `Card` en móvil; confirmación con `Dialog` antes de acciones de estado;
publicar nunca dice "Publicado": dice "Simulación"; nada de datos de auditoría en rutas públicas.

---

## G · Oportunidades, retos, comunidad, mensajería, Admin G y Company Portal

**Estado (2026-11-28): hecho en modo demo, Company Portal incluido.** Fixtures `TODO(seed)`, escrituras
simuladas (DEC-006). Pantallas por bloque en [ROUTES.md](ROUTES.md); operaciones BE-030…BE-067 en [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md).

| ID | Ticket | Depende | BE | Estado |
|---|---|---|---|---|
| G-01 | Challenges y miniproyectos: catálogos, detalle, propuesta con borrador y "Simular entrega" (fichas 16-20) | C-01 | BE-030…BE-033 | Hecho (demo) |
| G-02 | Oportunidades: catálogo con guardadas, detalle y candidatura en tres pasos (fichas 27-30 y 39) | C-01, B-05 | BE-035…BE-039, BE-057 | Hecho (demo) |
| G-03 | Comunidad (lista, hilo, responder, denunciar) y mensajería (bandeja, conversación, enviar) | C-01 | BE-051…BE-055, BE-074 | Hecho (demo) |
| G-04 | Admin G: usuarios, moderación de retos y oportunidades, cola de denuncias, reclamaciones, reportes y auditoría de ficha | F-02, G-01…G-03 | BE-063…BE-067 | Hecho (demo) |
| G-05 | Company Portal (`/company/*`, cuenta demo Elena): reutiliza los editores de ficha, encuestas y cursos con `scope: company` | F-03, F-05, F-06, G-04 | BE-068…BE-073 | Hecho (demo) |

Criterios y desviaciones:
- **G-03** se construyó antes que el resto de G porque comparte fixtures de personas; los mensajes de cada persona están aislados (DEC-067).
- **G-04:** moderación independiente de la publicación (DEC-075); cuentas sin datos de contacto (DEC-074); denuncias anónimas para quien modera (DEC-076).
  **Pendiente**: ocultar aún no retira el contenido de los catálogos públicos (BE-064, BE-065).
- **G-05:** `app/company/**` con la cuenta Elena (Datalia). Reutiliza los editores con `scope` y acciones por props (DEC-016, DEC-072), sin copiarlos. Identidad por `Session.companyId` (DEC-077), doble comprobación (DEC-078), analítica, embajadores, propuestas y candidaturas como ejemplo rotulado (DEC-079), sin mezclar Talent y Company (DEC-080).
- `adminNav` ya tiene sus 11 ítems en `live` (P-3 de PENDIENTES cerrado).

Siguiente paso del proyecto: conectar el backend módulo a módulo según [BACKEND_INTEGRATION_PLAN.md](BACKEND_INTEGRATION_PLAN.md).

---

## Transversales

| ID | Ticket | Notas |
|---|---|---|
| X-01 | Configurar ESLint (`eslint-config-next`) | No hay lint hoy |
| X-02 | Tests de humo (Playwright): rutas, 404, roles, ambos temas | Hecho: `npm run smoke` con `scripts/smoke-routes.json` (86 rutas, 390/768/1440 px, claro y oscuro) |
| X-03 | Fuentes con `next/font` (Inter, Space Grotesk) | Pendiente desde `MIGRACION.md` |
| X-04 | Peticiones al design system (DEC-007): la v1.1 resolvió 1–11; quedan NavBar responsive, StatStrip en móvil y el punto 12 | Para el equipo del DS |
| X-05 | `CLAUDE.md` cita `docs/brand-guide.md`, `docs/components/*.md` y `types/index.d.ts`, que no existen aquí | Los tipos están en `design-system/index.d.ts` |
| X-06 | Partir `data/mock.ts` en `data/fixtures/<dominio>.ts` | Hecho: `data/mock.ts` ya no existe; lo que quedaba vive en `data/fixtures/landing.ts` |
| X-07 | Preparar la migración a `frontend/` del monorepo: actualizar `MIGRACION.md`, `turbopack.root`, variables `BEWAY_*` | Cuando exista el repo (DEC-019) |

### X-04 · Peticiones al design system

| Componente | Problema | Propuesta |
|---|---|---|
| `Button` | La variante `outline` define `border` (shorthand) y en hover añade `borderColor`. Al salir del hover React quita `borderColor` y avisa en desarrollo: *"Removing a style property during rerender (borderColor) when a conflicting property is set (border)"*. Además el borde puede quedarse con el color del texto | En `VARIANTS` usar `borderWidth`, `borderStyle` y `borderColor` por separado (también en `onInverse`), o que `HOVER.outline` use `border: '1px solid var(--brand-gray-400)'` |
| `Radio`, `RadioGroup` | **Resuelto en v1.1:** input nativo y `role="radiogroup"` con flechas. E-03 los usa tal cual | — |
| `NavBar` | No es responsive (estilos inline, altura fija) y no tiene estado activo para enlaces | Menú móvil, ocultar búsqueda en móvil, enlaces con `aria-current` |
| `StatStrip` | Desborda en móvil con 4 elementos | Rejilla 2×2 o apilado por debajo de `sm` |
| — | No hay barra de navegación de demo/entorno | Valorar si `DemoBar` pasa al DS o se queda local |
