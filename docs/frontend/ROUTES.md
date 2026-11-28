# Mapa de rutas

Basado en el `02-route-map.md` acordado. Las URLs están en inglés (DEC-002). `(...)` es un route group sin segmento.

**Estado de producto:** `NOW` construir ya · `NEXT` siguiente bloque · `LATER` solo reservada.
**Estado real:** `Hecha` existe y funciona · `Shell` existe con contenido mínimo · `Redirección` · `—` no existe.
**Ticket:** dónde se construye (ver [ROADMAP.md](ROADMAP.md)).

**Layout `Shared`** (`app/(shared)/`, DEC-030): pantallas con una sola URL para visitantes y miembros. Con sesión se pintan
en el marco de Talent (misma cabecera, sin pie); sin sesión, en el público (con pie).

Una ruta sin construir **no se crea** y **no aparece en menús** (DEC-004). La navegación sale de `lib/routes.ts`.
Para presentar la demo, la `DemoBar` enlaza el inicio de cada espacio: `/`, `/talent/dashboard`, `/admin/dashboard` (DEC-013).

## A. Public y Auth

| URL | Pantalla | Producto | Real | Ticket | Layout | Acceso |
|---|---|---|---|---|---|---|
| `/` | Landing | NOW | Hecha | A-07, A-08 | Public | Público |
| `/companies` | Directorio de empresas: 27 publicadas (10 genéricas y 17 marcas), `?q=&category=&page=` | NOW | Hecha | C-03, fase 03 | Shared | Público |
| `/companies/[slug]` | Ficha canónica de empresa; las 17 marcas usan ficha continua con anclas y composición propia (DEC-060, DEC-061) | NOW | Hecha | C-02, fase 03 | Shared | Público; solo fichas publicadas |
| `/u/[username]` | Perfil compartible | NOW | Hecha | B-06 | Shared | Según visibilidad; privado por defecto |
| `/login` | Iniciar sesión | NOW | Hecha (demo) | B-02 | Auth | Público |
| `/signup` | Registrarse | NOW | Hecha (simulación) | B-01 | Auth | Público |
| `/forgot-password` | Recuperar acceso | NEXT | Hecha (simulación) | B-09 | Auth | Público |
| `/ayuda` | Ayuda: cuatro preguntas en acordeón nativo | NOW | Hecha | fase 07 (ficha 37) | Public | Público |
| `/privacy` | Privacidad | NOW | Hecha (borrador) | B-08 | Public | Público; texto sujeto a revisión legal |
| `/terms` | Términos | NOW | Hecha (borrador) | B-08 | Public | Público; texto sujeto a revisión legal |
| `/contact` | Contacto | NOW | Hecha (simulación) | B-08 | Public | Público |
| `/styleguide` | Guía de componentes | Interna | Hecha | — | Public | Público (herramienta del equipo) |

## B. Talent

| URL | Pantalla | Producto | Real | Ticket | Acceso |
|---|---|---|---|---|---|
| `/talent` | Redirección a dashboard | NOW | Redirección | A-04 | Sesión Talent |
| `/talent/dashboard` | Mi panel: próximo paso, tu semana, empresas, oportunidades y retos para ti, certificaciones; lateral con Score y eventos de ejemplo | NOW | Hecha (fase 06) | D-01, E-09 | Sesión Talent |
| `/talent/onboarding` | Primer perfil / alta (cuatro pasos, guardado simulado) | NOW | Hecha (simulación) | B-04, fase 07 | Sesión Talent |
| `/talent/profile` | Redirección a `/u/[username]` propio | NOW | Redirección | B-06 | Sesión Talent |
| `/talent/profile/edit` | Mi perfil y CV; vídeo pitch y adjunto en "Próximamente"; ventana "Vista para empresas" | NOW | Hecha (fase 06) | B-05 | Owner |
| `/talent/settings` | Cuenta y privacidad | NOW | Hecha | B-07 | Owner |
| `/talent/companies` | Redirección a `/companies` | NOW | Redirección | A-04 | Sesión Talent |
| `/talent/surveys` | Galería de encuestas (`?q=&company=`), Disponibles / Completadas | NEXT · alta | Hecha (fase 07) | E-02 | Sesión Talent |
| `/talent/surveys/[slug]` | Encuesta | NEXT · alta | Hecha (responder, o resumen si no es elegible, próxima, cerrada o enviada) | E-03 | Sesión Talent + elegibilidad |
| `/talent/courses` | Catálogo de certificaciones (`?q=&company=`), pestañas Todas / En curso / Completadas | NEXT · alta | Hecha (fase 04) | E-05 | Sesión Talent |
| `/talent/courses/[slug]` | Detalle de certificación; 404 si el slug no existe | NEXT · alta | Hecha (fase 04) | E-06 | Sesión Talent |
| `/talent/courses/[slug]/aula` | Aula: índice de bloques, marcado simulado, evaluación bloqueada hasta completar, acreditación si existe | NEXT · alta | Hecha (simulación, fase 04) | fase 04 | Sesión Talent + inscripción |
| `/talent/credentials` | Habilidades, certificaciones y evidencias (validadas y Proof of Work son ejemplos rotulados) | NEXT | Hecha (fase 06) | E-07 | Owner |
| `/talent/opportunities` | Catálogo de oportunidades (`?q=&company=&modality=&type=&saved=1`) | NEXT | Hecha (fase 07) | fase 07 | Sesión Talent |
| `/talent/opportunities/[slug]` | Detalle de oportunidad; 404 si no existe | NEXT | Hecha (fase 07) | fase 07 | Sesión Talent |
| `/talent/opportunities/[slug]/apply` | Candidatura en tres pasos (perfil, motivación, revisión) | NEXT | Hecha (simulación, DEC-053) | fase 07 | Sesión Talent |
| `/talent/challenges` | Catálogo de challenges (`?q=&company=`) | NEXT | Hecha (fase 05) | fase 05 | Sesión Talent |
| `/talent/challenges/[slug]` | Detalle de challenge; un miniproyecto o slug inexistente da 404 | NEXT | Hecha (fase 05) | fase 05 | Sesión Talent |
| `/talent/challenges/[slug]/submit` | Propuesta: borrador y "Simular entrega" | NEXT | Hecha (simulación, fase 05) | fase 05 | Participante habilitado |
| `/talent/miniprojects` | Catálogo de miniproyectos | NEXT | Hecha (fase 05) | fase 05 | Sesión Talent |
| `/talent/miniprojects/[slug]` | Detalle de miniproyecto con briefing | NEXT | Hecha (fase 05) | fase 05 | Sesión Talent |
| `/talent/community` | Comunidad: lista, buscador y empresa (`?q=&company=`) | LATER | Hecha (simulación) | G (BE-051) | Sesión Talent |
| `/talent/community/[slug]` | Conversación: hilo, responder y denunciar (simulación) | LATER | Hecha (simulación; 404 si no existe) | G (BE-052, BE-053) | Sesión Talent |
| `/talent/messages` | Bandeja de mensajes (solo los de la propia persona) | LATER | Hecha (simulación) | G (BE-054) | Sesión Talent |
| `/talent/messages/[id]` | Conversación de mensajes: leer y enviar (simulación) | LATER | Hecha (simulación; 404 si no es suya) | G (BE-055) | Sesión Talent |
| `/talent/*` sin pantalla | 404 dentro del shell | — | Hecha | A-05 | Sesión Talent |

**Cursos ≠ credenciales** (DEC-010). `/talent/courses` son programas que se descubren o cursan; `/talent/credentials`
son logros ya obtenidos. La ruta `/talent/certifications` del demo antiguo equivale a `/talent/credentials` (DEC-021):
si hay enlaces compartidos a ella, se añade una redirección cuando exista E-07.

## C. Company (privado)

**Hecho en demo (2026-11-28):** el Company Portal vive en `app/company/` con la cuenta demo Elena Ruiz (Datalia, BE-068…BE-073,
DEC-077…DEC-080). `company/layout.tsx` comprueba el rol `company` y `Session.companyId` y monta `AppShell space="company"`; sin ellos,
`PageState forbidden`. Cada página y cada acción vuelven a comprobar la empresa (DEC-078); una empresa ajena da 404 (DEC-077).
`proxy.ts` protege `/company/*`. Analítica, embajadores, propuestas y candidaturas son ejemplo rotulado (DEC-079). Elena solo es Empresa:
`/talent/dashboard` le da 404 (DEC-080). Los editores de F-05 y F-06 se reutilizan con `scope: company` (DEC-016).

| URL | Pantalla | Real | Ticket | Acceso |
|---|---|---|---|---|
| `/company` | Redirección a dashboard | Hecha | G-05 | Representante |
| `/company/dashboard` | Visión general: resumen de la empresa | Hecha (simulación) | BE-068 | Representante |
| `/company/profile` | Administración de ficha (editor `scope: company`, a revisión) | Hecha (simulación) | BE-068 | Representante autorizado |
| `/company/surveys`, `/new`, `/[id]/edit` | Encuestas de la empresa: listado y editor, a revisión | Hecha (simulación) | BE-068 | Representante autorizado |
| `/company/courses`, `/new`, `/[id]/edit` | Cursos de la empresa: listado y editor | Hecha (simulación) | BE-069 | Representante autorizado |
| `/company/challenges` | Challenges propios con propuestas recibidas y su estado | Hecha (ejemplo rotulado) | BE-071 | Representante autorizado |
| `/company/opportunities` | Oportunidades propias y candidaturas filtradas por consentimiento | Hecha (ejemplo rotulado) | BE-070 | Representante autorizado |
| `/company/analytics` | Analítica agregada | Hecha (ejemplo rotulado) | BE-073 | Representante autorizado |
| `/company/talent` | Talento: perfiles públicos que siguen a la empresa | Hecha | BE-072 | Representante autorizado |
| `/company/ambassadors` | Embajadores | Hecha (ejemplo rotulado) | BE-073 | Representante autorizado |

## D. Admin CLH

| URL | Pantalla | Producto | Real | Ticket | Acceso |
|---|---|---|---|---|---|
| `/admin` | Redirección a dashboard | NOW | Redirección | A-04 | Admin |
| `/admin/dashboard` | Inicio del backoffice: cifras de fichas por estado y cola editorial | NOW mínimo | Hecha (ejemplo) | F-01 | Admin |
| `/admin/companies` | Listado editorial de fichas (`?q=&status=`) | NOW mínimo | Hecha (simulación) | F-02 | Admin |
| `/admin/companies/[id]/edit` | Editor modular de ficha; 404 por id | NOW mínimo | Hecha (simulación) | F-03 | Admin |
| `/admin/reviews` | Cola editorial | NOW mínimo | Hecha (simulación) | F-04 | Admin |
| `/admin/reviews/[id]` | Detalle de revisión: antes y después, aprobar o pedir cambios | NOW mínimo | Hecha (simulación) | F-04 | Admin |
| `/admin/surveys` | Listado de encuestas (`?q=&company=<id>&status=`) | NEXT · alta | Hecha (simulación) | F-05 | Admin |
| `/admin/surveys/new` | Editor de encuesta nueva | NEXT · alta | Hecha (simulación) | F-05 | Admin |
| `/admin/surveys/[id]/edit` | Editor de encuesta: datos, audiencia, consentimiento, preguntas, vista previa, publicar y cerrar | NEXT · alta | Hecha (simulación) | F-05 | Admin |
| `/admin/courses` | Listado de cursos (`?q=&company=<slug>&status=`) | NEXT · alta | Hecha (simulación) | F-06 | Admin |
| `/admin/courses/new` | Editor de curso nuevo | NEXT · alta | Hecha (simulación) | F-06 | Admin |
| `/admin/courses/[id]/edit` | Editor de curso | NEXT · alta | Hecha (simulación) | F-06 | Admin |
| `/admin/companies/[id]/audit` | Auditoría privada de la ficha | G | Hecha (ejemplo) | G | Admin |
| `/admin/users` | Usuarios (`?q=&status=`) | G | Hecha (simulación) | G | Admin |
| `/admin/users/[id]` | Detalle de cuenta sin correo ni teléfono; suspender, reactivar y roles | G | Hecha (simulación) | G | Admin |
| `/admin/challenges` | Moderación de retos | G | Hecha (simulación) | G | Admin |
| `/admin/opportunities` | Moderación de oportunidades | G | Hecha (simulación) | G | Admin |
| `/admin/community` | Cola de denuncias de la comunidad | G | Hecha (simulación) | G | Admin |
| `/admin/claims` | Reclamaciones de ficha por representantes | G | Hecha (simulación) | G | Admin |
| `/admin/reports` | Reportes agregados (ejemplo) | G | Hecha (ejemplo) | G | Admin |
| `/admin/*` sin pantalla | 404 dentro del shell | — | Hecha | A-05 | Admin |

Admin usa `[id]` (identificador estable) y Public usa `[slug]` (legible, puede cambiar). Ver DEC-011.

## Estado a 2026-11-28 (fases 03 a 07 y bloques F y G, en demo)

Construido en `demo/frontend-completo` con fixtures y escrituras simuladas (DEC-006). Detalle de operaciones: BE-026…BE-067 en
[BACKEND_HANDOFF.md](BACKEND_HANDOFF.md); cómo se conectan: [BACKEND_INTEGRATION_PLAN.md](BACKEND_INTEGRATION_PLAN.md).

- **Menús:** `publicNav` y `talentNav` ya marcan `live` Empresas, Certificaciones, Challenges, Miniproyectos, Encuestas, Oportunidades y
  Comunidad. `adminNav` tiene 11 ítems `live` (Inicio, Empresas, Revisiones, Encuestas, Cursos, Usuarios, Challenges, Oportunidades,
  Comunidad, Claiming, Reportes) y `companyNav` 9. El menú personal (`components/shells/AccountMenus.tsx`) lleva a Comunidad y Mensajes
  en talento y a "Mi panel" (`/company/dashboard`) en empresa.
- **Rutas con filtros en la URL** (resueltos en servidor): `?q=` y `?company=` en certificaciones, challenges, encuestas, oportunidades y
  comunidad; `?company=` solo admite una empresa publicada. Los bloques de la ficha de marca enlazan a estos catálogos y un bloque sin
  registros se muestra como "Próximamente" sin enlace (DEC-062).
- **Moderación:** ocultar un reto o una oportunidad en `/admin/challenges` y `/admin/opportunities` aún **no** los retira del catálogo
  público (BE-064). Ocultar un texto en `/admin/community` tampoco cambia la vista pública (BE-065).
- **Company Portal:** hecho en demo (`/company/*`, cuenta Elena); ver sección C.
- **Cuentas de demo:** Lucía (Talent y Admin CLH), Marcos (Talent, perfil privado) y Elena (Company Portal, solo Empresa).

## Estado del bloque C (2026-10-22)

`/companies` filtra y pagina en servidor con `?q=`, `?category=<slug>` y `?page=`. `/companies/[slug]` acepta `?tab=<módulo>`
(`summary`, `culture`, `programs`, `openings`, `locations`, `sources`). Una ficha en borrador o inexistente da 404 sin distinguirse
(C-04). Seguir empresa es una simulación (DEC-032). Pendiente de backend: BE-008, BE-009, BE-025.

## Estado del bloque B (2026-10-22)

Todas las rutas de acceso y de perfil funcionan en modo demo. Las escrituras son simulaciones (DEC-006).
Acceso: cookie `bw_demo` (DEC-023). Sin cookie, `proxy.ts` manda `/talent/*`, `/admin/*` y `/company/*` a `/login?next=<ruta>`.
Cuentas: Lucía (Talent y Admin CLH) y Marcos (solo Talent, perfil privado). Un nombre de usuario antiguo da 404.

## Redirecciones y legado

| Origen | Destino | Tipo | Dónde | Motivo | Quitar cuando |
|---|---|---|---|---|---|
| `/empresas` | `/companies` | 307 | `next.config.ts` | URL del prototipo | Nadie use enlaces antiguos |
| `/registro` | `/signup` | 307 | `next.config.ts` | URL del prototipo | Ídem |
| `/talent` | `/talent/dashboard` | 307 | `app/talent/page.tsx` | Entrada del espacio | Permanente |
| `/talent/companies` | `/companies` | 307 | `app/talent/companies/page.tsx` | Ficha única (DEC-001, decisión 3) | Si hay exploración personalizada |
| `/admin` | `/admin/dashboard` | 307 | `app/admin/page.tsx` | Entrada del espacio | Permanente |
| `/talent/certifications` | `/talent/credentials` | — | No se crea | Ruta del demo antiguo (DEC-021) | No hay enlaces que proteger (E-07) |
| `/programas` | `/talent/challenges` | 307 | `app/(public)/programas/page.tsx` | Legado del starter: mentorías, retos y prácticas, no cursos (E-08, DEC-035) | Ya existen retos y oportunidades: decidir si se retira |

Rutas demo antiguas que **no** se deben recrear: `/talent/empresa/santander`, `/talent/perfil/...`, `/beta`.

## Reglas especiales

- Slug inexistente o ficha no publicada: `notFound()` dentro del marco de quien mira (`app/(shared)/not-found.tsx`).
- `/u/[username]` privado: estado "Este perfil es privado" sin ningún dato del usuario, ni siquiera el nombre.
- `/u/[username]` con un username antiguo: 404. Los usernames se pueden cambiar y el anterior deja de funcionar (DEC-017).
- Sin sesión en `/talent/*`: hoy `PageState signed-out`; con `/login`, redirección a `/login?next=<ruta>` validando que `next` sea interna.
- Sin rol en Company/Admin: `PageState forbidden`. Nunca basta con ocultar el menú.
- `/talent/profile` resuelve el username de la sesión, nunca de un parámetro.
- Mensajería: `/talent/messages` y `/talent/messages/[id]` existen en la demo (bloque G, simulación). Se llega desde el menú personal (Mi espacio), no desde la cabecera. Enviar y denunciar no llegan a nadie (DEC-006).
- Comunidad: `/talent/community` está en la cabecera de talento. Los filtros de empresa aceptan cualquier empresa publicada; una sin conversaciones da la lista vacía.
