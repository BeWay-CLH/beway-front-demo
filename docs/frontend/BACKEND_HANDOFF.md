# Necesidades para backend

Lo que el frontend va a necesitar. **No son endpoints existentes ni propuestos como URL**: son operaciones con sus
datos, permisos y errores. El backend decide forma, transporte y DTOs; el frontend escribirá adapters
([FRONTEND_MODELS.md](FRONTEND_MODELS.md#adapters-cuando-exista-la-api)).

Estado de todas: **Pendiente — DTO por definir**, salvo que se indique.

**Columna "Bloque":** las letras son los bloques del [ROADMAP](ROADMAP.md); "Fase 0X" son las fases de la corrección visual
([PLAN](../correcciones-visuales/PLAN.md)). Cómo se conecta cada una, módulo a módulo y en qué orden:
[BACKEND_INTEGRATION_PLAN.md](BACKEND_INTEGRATION_PLAN.md).

## Resumen

| ID | Operación | Pantallas | Bloque |
|---|---|---|---|
| BE-001 | Sesión, identidad y roles | Todas las privadas | A/B |
| BE-002 | Alta, verificación de correo, acceso, cierre de sesión | `/signup`, `/login` | B |
| BE-003 | Autorización de operaciones Admin y registro de auditoría | `/admin/*` | A/F |
| BE-004 | Guardar el onboarding | `/talent/onboarding` | B |
| BE-005 | Leer perfil por username respetando visibilidad | `/u/[username]`, `/talent/profile` | B |
| BE-006 | Editar el perfil propio | `/talent/profile/edit` | B |
| BE-007 | Cuenta y privacidad | `/talent/settings` | B |
| BE-008 | Catálogo de empresas publicadas | `/companies` | C |
| BE-009 | Ficha de empresa por slug | `/companies/[slug]` | C |
| BE-010 | Encuestas disponibles para el usuario | `/talent/surveys` | E |
| BE-011 | Detalle de encuesta | `/talent/surveys/[slug]` | E |
| BE-012 | Guardar borrador y enviar respuestas | `/talent/surveys/[slug]` | E |
| BE-013 | Catálogo de cursos | `/talent/courses` | E |
| BE-014 | Detalle de curso e interés de inscripción | `/talent/courses/[slug]` | E |
| BE-015 | Credenciales del usuario | `/talent/credentials`, perfil | E |
| BE-016 | Fichas de empresa en el backoffice: listar, editar, enviar a revisión | `/admin/companies*` | F |
| BE-017 | Cola editorial: aprobar, pedir cambios, publicar | `/admin/reviews` | F |
| BE-018 | Gestión de encuestas | `/admin/surveys` | F |
| BE-019 | Gestión de cursos | `/admin/courses` | F |
| BE-020 | Unicidad y redirección de slugs y usernames | Ficha, perfil | B/C |
| BE-021 | Resumen del dashboard Talent | `/talent/dashboard` | D |
| BE-022 | Formulario de contacto | `/contact` | B |
| BE-023 | Recuperación de contraseña | `/forgot-password` | B |
| BE-024 | Cifras públicas de la landing | `/` | A-08 |
| BE-025 | Seguir y dejar de seguir empresas | `/companies/[slug]`, perfil propio, audiencia de encuestas | C |
| BE-026 | Aprendizaje: progreso del catálogo por persona | `/talent/courses` | Fase 04 |
| BE-027 | Aprendizaje: inscripciones y progreso por persona | `/talent/courses*` | Fase 04 |
| BE-028 | Aula: módulos, bloques y marcado | `/talent/courses/[slug]/aula` | Fase 04 |
| BE-029 | Credencial emitida por el programa | aula, `/talent/courses/[slug]` | Fase 04 |
| BE-030 | Challenges y miniproyectos: catálogo y detalle | `/talent/challenges*`, `/talent/miniprojects*` | Fase 05 |
| BE-031 | Participación: unirse y empezar | challenges y miniproyectos | Fase 05 |
| BE-032 | Propuesta: borrador y envío | `/talent/challenges/[slug]/submit` | Fase 05 |
| BE-033 | Documento de apoyo de la propuesta | `/talent/challenges/[slug]/submit` | Fase 05 |
| BE-035 | Oportunidades: catálogo | `/talent/opportunities` | Fase 07 |
| BE-036 | Oportunidades: detalle por slug | `/talent/opportunities/[slug]` | Fase 07 |
| BE-037 | Oportunidades recomendadas | panel, catálogo | Fase 07 |
| BE-038 | Oportunidades guardadas | catálogo y detalle | Fase 07 |
| BE-039 | Envío de candidatura | `/talent/opportunities/[slug]/apply` | Fase 07 |
| BE-040 | Encuestas: galería con estado por persona | `/talent/surveys` | Fase 07 |
| BE-041 | Encuestas: filtros de la galería en servidor | `/talent/surveys` | Fase 07 |
| BE-042 | Acceso con credenciales reales | `/login` | Fase 07 |
| BE-043 | Guardar el onboarding del perfil | `/talent/onboarding` | Fase 07 |
| BE-044 | Alta de cuenta | `/signup` | Fase 07 |
| BE-051 | Comunidad: listar y buscar conversaciones, filtrar por empresa | `/talent/community` | G |
| BE-052 | Comunidad: leer un hilo y publicar una respuesta | `/talent/community/[slug]` | G |
| BE-053 | Comunidad: denunciar una conversación o una respuesta | `/talent/community/[slug]` | G |
| BE-054 | Mensajes: bandeja de la persona | `/talent/messages` | G |
| BE-055 | Mensajes: leer una conversación y enviar un mensaje | `/talent/messages/[id]` | G |
| BE-056 | Perfil: vídeo pitch | `/talent/profile/edit` | Fase 06 |
| BE-057 | Perfil: CV adjunto, especialidad e idiomas | `/talent/profile/edit`, candidatura | Fase 06 |
| BE-058 | Habilidades validadas y evidencias | `/talent/credentials` | Fase 06 |
| BE-059 | BEWAY Score y ranking de talento | `/talent/dashboard` | Fase 06 |
| BE-060 | Eventos y actividad del perfil | `/talent/dashboard`, `/talent/profile/edit` | Fase 06 |
| BE-061 | Admin: encuestas, lectura y escritura | `/admin/surveys*` | F |
| BE-062 | Admin: cursos, lectura y escritura | `/admin/courses*` | F |
| BE-063 | Admin: usuarios, suspender y roles | `/admin/users*` | G |
| BE-064 | Admin: moderación de retos y oportunidades | `/admin/challenges`, `/admin/opportunities` | G |
| BE-065 | Admin: cola de denuncias de la comunidad | `/admin/community` | G |
| BE-066 | Admin: reclamaciones de ficha | `/admin/claims` | G |
| BE-067 | Admin: reportes agregados y auditoría de ficha | `/admin/reports`, `/admin/companies/[id]/audit` | G |
| BE-068 | Company Portal: ficha, encuestas y revisión con alcance empresa | `/company/profile`, `/company/surveys*` | G |
| BE-069 | Company Portal: cursos de la empresa | `/company/courses*` | G |
| BE-070 | Company Portal: candidaturas filtradas por consentimiento | `/company/opportunities` | G |
| BE-071 | Company Portal: propuestas recibidas por challenge y su estado | `/company/challenges` | G |
| BE-072 | Company Portal: talento que sigue a la empresa | `/company/talent` | G |
| BE-073 | Company Portal: analítica agregada y embajadores | `/company/analytics`, `/company/ambassadors` | G |
| BE-074 | Mensajes: marcar conversación como leída (propuesto) | `/talent/messages*` | G |
| BE-075 | Notificaciones de la persona (propuesto) | cabecera | G |

---

> **Estado (bloque B, demo):** el frontend ya usa estas operaciones con datos de ejemplo. La sesión es la cookie
> `bw_demo` con el id de una cuenta de ejemplo (DEC-023). Lo que espera del backend está en cada BE.

### BE-001 · Sesión, identidad y roles
- **Necesita:** `userId`, `username`, `displayName`, `roles[]` (`talent`, `company`, `admin`), si el correo está verificado y si el onboarding está completo.
- **Uso:** guards de layout, redirección a `/login?next=` desde `proxy.ts`, cabeceras de los shells.
- **Permisos:** el backend es la única autoridad; el frontend solo decide qué pantalla mostrar.
- **Errores:** sesión caducada → la UI lleva a `/login?next=`.
- **Preferencia:** cookie httpOnly; nada de tokens en `localStorage`.
- **Frontend hoy:** `lib/session.ts` lee `bw_demo`; `proxy.ts` redirige. Al llegar la API se sustituye la lectura por la
  verificación real de la cookie del backend, sin tocar las pantallas.

### BE-002 · Alta, verificación, acceso
- **Entradas alta:** nombre completo (2–80), correo, contraseña (≥ 8), intención (`talent`/`company`, OI-007), aceptación de términos con versión.
- **Entradas acceso:** correo y contraseña (DEC-018). Google y otros proveedores, después: conviene que el modelo de
  identidad admita varios métodos por cuenta desde el principio.
- **Estados que la UI pinta:** correo ya registrado · verificación pendiente · enlace caducado · credenciales incorrectas · cuenta bloqueada · demasiados intentos.
- **Auditoría:** alta, verificación, acceso fallido.
- **No filtrar** si un correo existe en mensajes de acceso o recuperación.

### BE-003 · Autorización Admin y auditoría
- Toda operación de BE-016…BE-019 exige rol `admin` en servidor.
- Registro de auditoría: quién, cuándo, qué entidad, qué cambió (antes/después). Solo visible en `/admin/companies/[id]/audit` (LATER).
- **Errores:** sin rol → 403; la UI muestra `PageState forbidden`.

### BE-004 · Onboarding
- **Entradas por paso:** titular, ubicación, sobre ti · experiencia y formación básicas · intereses (categorías del catálogo) · visibilidad (por defecto `private`).
- **Necesita:** guardar por paso (reanudar) y marcar onboarding completo.
- **Validaciones:** las de `ProfileFormVM`.

### BE-005 · Perfil por username
- **Público:** devuelve `PublicProfileVM` público.
- **Privado:** devuelve solo que es privado; **ningún** dato personal (DEC-012). Mismo comportamiento para usuarios sin sesión, otros usuarios y empresas, salvo reglas futuras (OI-005).
- **Inexistente o username antiguo:** 404 (DEC-017: al cambiar el username, el anterior deja de existir). Indistinguible
  en tiempo de un privado (evitar enumeración, a criterio del backend).
- **Owner:** `isOwner: true` y siempre ve su perfil completo.

### BE-006 · Edición del perfil propio
- **Entradas:** `ProfileFormVM`. Solo el owner.
- **Validaciones:** longitudes, fechas coherentes (`end ≥ start`), máximo de elementos por lista.
- **Errores:** conflicto de edición concurrente (si aplica), validación por campo.

### BE-007 · Cuenta y privacidad
- Cambiar visibilidad, preferencias de notificación, correo (con reverificación), contraseña, cerrar sesión en todos los dispositivos, solicitar baja.
- **Auditoría:** cambios de visibilidad, correo y contraseña.

### BE-008 · Catálogo de empresas
- **Solo fichas publicadas.** Filtros: categoría, texto. Paginación (hoy 6 por página).
- **Necesita por empresa:** `CompanyCardVM`.
- **Cifras:** las `stats` deben ser reales o no enviarse (el frontend no las inventa).
- **Frontend hoy (C-03):** `getCompanies({ q, category, page })` ya resuelve en servidor con `?q=`, `?category=<slug>` y `?page=`.
  Necesita del backend: texto sobre nombre y descripción, categoría por slug estable, tamaño de página (hoy 6), total y el
  listado de categorías **de fichas publicadas** (una categoría con solo borradores no debe aparecer). Sin acentos en la comparación.

### BE-009 · Ficha por slug
- **Necesita:** `CompanyDetailVM` sin `isStale` (lo calcula frontend con `lastReviewedAt`, OI-004) y con fuentes por módulo si las hay.
- No publicada o inexistente → 404. Slug antiguo → indicar el nuevo (BE-020).
- **Nunca** incluir notas internas, auditoría ni datos de contacto no públicos (decisión 13).
- **Frontend hoy (C-02, C-04):** espera `modules` en orden y solo los que tienen contenido, `sources` con `id`, `label`, `retrievedAt`
  y `url` solo si es real, y `sourceIds` en cada módulo. El estado editorial (`draft`) nunca viaja. El frontend calcula
  `isStale`. Para saber si la persona sigue la empresa necesita `isFollowing` en la misma lectura (BE-025).

### BE-010 · Encuestas disponibles
- **Necesita:** `SurveySummaryVM[]` con `participation` y `eligibility` del usuario actual.
- **Audiencia (DEC-016):** encuestas de empresas que el usuario sigue (BE-025) o en las que está interesado (OI-017).
  CLH publica como una empresa más.
- Filtros: disponibles / completadas.
- **Frontend hoy (E-02):** `getSurveys(userId)` devuelve **todas** las encuestas de empresas publicadas y el frontend las reparte: Disponibles
  (abiertas, próximas, cerradas), Completadas y "No son para ti por ahora". La elegibilidad (`follows`, `interested`, `not-eligible`) se calcula
  en el servicio con BE-025 y los intereses del perfil. Para listar las no elegibles el backend debe devolverlas también, solo con
  título, empresa y fechas, o decirlo y el frontend deja de pintar esa sección. `questionCount` se deriva de las secciones: si el listado no
  trae preguntas, hay que enviarlo.

### BE-011 · Detalle de encuesta
- **Necesita:** `SurveyDetailVM`. Si no es elegible, cerrada o próxima: el resumen, sin preguntas.
- **Privacidad:** texto de quién verá las respuestas y consentimiento con versión (OI-008).
- **Frontend hoy (E-03):** el servicio devuelve `SurveyPageVM`, con `kind: 'info'` y un `reason` (`not-eligible`, `upcoming`, `closed`,
  `completed`) cuando no se puede responder y **sin** preguntas. Una encuesta ya completada no devuelve las respuestas de la persona: es
  una pregunta abierta (OI-022).

### BE-012 · Respuestas de encuesta
- **Guardar borrador** (reanudar en otro dispositivo) y **enviar** (definitivo).
- **Validaciones servidor:** obligatorias, tipos, límites de longitud y de selección, encuesta abierta, elegibilidad, consentimiento aceptado.
- **Idempotencia:** un envío por usuario y encuesta; reintentos no duplican.
- **Errores:** encuesta cerrada durante la respuesta · ya enviada · validación por pregunta.
- **Auditoría:** envío con versión de la encuesta y del consentimiento.
- **Frontend hoy (E-03):** el borrador vive solo en `sessionStorage`; el servidor puede aportar `savedDraft` y el del navegador manda. Enviar
  llama a `submitSurveyAnswers(surveyId, answers)` y recibe `{ simulated: true }`. Respuestas: `Record<questionId, string | string[] | number>`
  (número en `scale`). Reglas que el frontend ya aplica y el servidor debe repetir: obligatorias, `max` en `multiple`, `maxLength` en texto,
  consentimiento aceptado (`consent.required`) y que la encuesta esté abierta para esa persona.

### BE-013 · Catálogo de cursos
- **Necesita:** `CourseSummaryVM[]`. Filtros: formato, estado, tema.
- **Frontend hoy (E-05):** `getCourses({ format, status })`, ordenado por estado (abiertos, próximos, cerrados) y fecha de inicio. El filtro por
  tema (`topics`) no tiene pantalla todavía.

### BE-014 · Detalle de curso
- **Necesita:** `CourseDetailVM`. Inscripción: "me interesa" interno o URL externa **real**.
- **Errores:** curso cerrado, sin plazas.
- **Frontend hoy (E-06):** todos los cursos son `enrollment: { kind: 'interest-only' }`. "Me interesa" llama a `setInterest(courseId, interested)` y
  recibe `{ simulated: true }`; si más adelante hay URL real se usa `kind: 'external'` (LQ-10: qué recibe el proveedor).

### BE-015 · Credenciales
- **Necesita:** `CredentialVM[]` del usuario; solo las emitidas por un emisor identificado.
- La UI no emite credenciales. Modelo de verificación pendiente (OI-009).
- **Frontend hoy (E-07):** `getCredentials(userId)`, más recientes primero; `courseSlug` solo si viene de un curso de BeWay (la pantalla lo
  enlaza). Sin sello de verificación (DEC-021). Solo la propia persona la ve; si el perfil público las muestra será otra decisión (LQ-04, LQ-07).

### BE-016 · Fichas en backoffice
- Listar con estado editorial, buscar y filtrar · leer por `id` · guardar borrador por módulo · enviar a revisión · archivar.
- **Validaciones:** slug único, módulo Resumen obligatorio, fuentes con fecha.
- **Auditoría:** BE-003.

### BE-017 · Cola editorial
- Listar envíos pendientes con módulos cambiados · aprobar y publicar · pedir cambios con comentario.
- **Errores:** envío ya resuelto por otra persona.

### BE-018 · Gestión de encuestas
- La usan Admin CLH (para `cmp-clh` y cualquier empresa) y, en G, los representantes de cada empresa (solo la suya).
- Crear, editar (secciones, preguntas, consentimiento), elegir audiencia (seguidores, interesados), programar apertura y
  cierre, publicar, cerrar, exportar resultados (LATER).
- No editar preguntas de una encuesta con respuestas (o versionar).

### BE-019 · Gestión de cursos
- Crear, editar, publicar, cerrar; asociar emisión de credencial.

### BE-020 · Slugs y usernames
- Unicidad y formato `a-z0-9-` (3–30).
- **Usernames:** se pueden cambiar; el anterior deja de resolver (DEC-017). Si queda libre o bloqueado, a criterio del backend.
- **Slugs de empresa:** el antiguo indica el nuevo para no romper enlaces compartidos (DEC-011).

### BE-021 · Resumen del dashboard
- Agregado de `TalentDashboardVM` o, si se prefiere, el frontend lo compone con BE-005, BE-008, BE-010 y BE-013.
- **Frontend hoy (D-01):** lo compone `getTalentDashboard(userId)` con perfil (BE-005), empresas (BE-008) y seguidas (BE-025). No necesita
  un endpoint propio para funcionar; un agregado solo ahorraría tres lecturas.
- **Necesita (propio o compuesto):** apartados del perfil con su estado (los cinco de `ProfileCompletionVM`), intereses, visibilidad,
  ids de empresas que sigue y fichas **publicadas** cuya categoría coincide con algún interés (el filtro por categoría de BE-008 sirve).
- **Reglas de negocio que el backend debe respetar:** el dashboard no calcula "afinidad" ni puntuación: coincide la categoría o no
  (decisión 11 del brief). El porcentaje de completitud son cinco apartados iguales; si producto cambia los apartados, cambia aquí y
  en el editor a la vez.
- **Pendiente:** cómo saber que alguien es nuevo y debe pasar por el onboarding (OI-021). Hoy se deduce de que no tiene ningún apartado.
- **Permisos:** solo la propia persona. No devuelve datos de otras personas.
- **E-09 (hecho):** `TalentDashboardVM` incluye `surveys` (abiertas, para esta persona y sin completar, las que cierran antes primero) y
  `courses` (abiertos), compuestos con BE-010 y BE-013. Si el backend ofrece el agregado, solo debe respetar esas reglas.

### BE-022 · Contacto
- Nombre, correo, motivo, mensaje (≤ 2.000), consentimiento. Anti-spam en servidor.

### BE-023 · Recuperación de contraseña
- Solicitar enlace (respuesta idéntica exista o no el correo), restablecer con token caducable.

### BE-024 · Cifras públicas de la landing
- Las cifras actuales (1.240 perfiles, 86 empresas, 18 retos, 42 mentores) son inventadas (OI-003).
- **Necesita:** conteos reales y públicos (perfiles, empresas publicadas, retos abiertos, mentores; qué cuenta como
  "perfil" lo decide producto) con fecha de cálculo. Puede ser un valor cacheado.
- Si un conteo no está disponible, no se envía y el frontend no pinta esa cifra.

### BE-025 · Seguir empresas
- Seguir / dejar de seguir una empresa publicada; listar las empresas que sigue el usuario; saber si sigue una ficha concreta.
- **Permisos:** solo el propio usuario. Si la empresa ve quién la sigue lo decide legal (LQ-03, LQ-05).
- **Uso:** botón en la ficha (C-05), audiencia de encuestas (BE-010), empresas sugeridas en el dashboard (BE-021).
- **Frontend hoy (C-05):** `setFollowing(companyId, following)` devuelve una simulación; los cambios solo viven en `sessionStorage`.
  "Empresas que sigues" se pinta únicamente para el titular del perfil: el backend no debe devolver esa lista a nadie más.

### BE-051 · Comunidad: listar y buscar
- Listar las conversaciones de talento, buscar por texto (título, extracto, tema y autor) y filtrar por empresa (`?company=<slug>`). Orden: la más reciente primero.
- **Necesita:** por conversación, id, slug, título, extracto, tema o empresa, autor (nombre visible), fecha y número de respuestas. Solo empresas publicadas en el filtro y en el tema.
- **Errores:** empresa inexistente o no publicada: el frontend la ignora. Una empresa sin conversaciones devuelve lista vacía.
- **Frontend hoy:** `getCommunityTopics({ q, company })` sobre `data/fixtures/community.ts`. Los autores son nombres de ejemplo.
- **Permisos:** cualquier persona de talento con sesión. No se muestran datos personales reales.

### BE-052 · Comunidad: hilo y responder
- Leer una conversación con sus respuestas, por slug · publicar una respuesta de texto (≤ 2.000 caracteres).
- **Necesita:** cuerpo, autor, fecha y respuestas en orden cronológico. Para responder: slug y texto.
- **Errores:** conversación inexistente (404 dentro del espacio); respuesta vacía o de más de 2.000 caracteres; sesión caducada.
- **Frontend hoy:** la lectura sale de fixtures. Responder devuelve `Simulated`; la respuesta solo vive en `sessionStorage` (DEC-066).
- **Permisos:** cualquier persona de talento con sesión. Moderación previa y límite de frecuencia: pendiente de producto.

### BE-053 · Comunidad: denunciar
- Denunciar una conversación o una respuesta del ejemplo. El frontend envía solo el id del objetivo; el motivo no se pide todavía.
- **Necesita:** id del objetivo (conversación o respuesta), id de quien denuncia, fecha, y el flujo de moderación que la recoge.
- **Errores:** objetivo inexistente en la conversación; denuncia repetida (el frontend la muestra como ya denunciada en la visita; el backend decide si es idempotente); denunciar una respuesta propia (el frontend no lo ofrece; el backend debe rechazarlo si llega).
- **Frontend hoy:** acción simulada que valida que el objetivo exista (DEC-068). Nada llega a moderación.
- **Permisos:** quien denuncia no ve quién más denunció. Ocultar un contenido denunciado solo tras decisión de moderación: pendiente de producto.

### BE-054 · Mensajes: bandeja
- Listar las conversaciones de la persona: interlocutor (nombre y organización), asunto, último mensaje, fecha de la última actividad y si hay novedades.
- **Necesita:** por conversación, id, interlocutor, asunto, último mensaje, fecha y marca de no leído. Quién marca una conversación como leída, y cuándo, lo define el backend: hoy el frontend no lo hace.
- **Errores:** ninguno. Una bandeja vacía es un estado normal.
- **Frontend hoy:** `getMessageThreads(userId)` sobre `data/fixtures/messages.ts`. Cada persona ve solo las suyas (DEC-067).
- **Permisos:** solo la propia persona. El backend nunca devuelve conversaciones ajenas ni cuenta sus novedades a nadie más.

### BE-055 · Mensajes: leer y enviar
- Leer una conversación propia con sus mensajes · enviar un mensaje de texto (≤ 2.000 caracteres) a una conversación propia.
- **Necesita:** por mensaje, emisor (la persona o el interlocutor), texto y fecha. Para enviar: id de conversación y texto.
- **Errores:** conversación ajena o inexistente (404); mensaje vacío o de más de 2.000 caracteres; sesión caducada.
- **Frontend hoy:** sin adjuntos (la demo no los admite). Enviar devuelve `Simulated`; el mensaje solo vive en `sessionStorage` (DEC-066).
- **Permisos:** solo la propia persona y el interlocutor de cada conversación. Quién puede iniciar una conversación nueva: pendiente de producto, fuera de G.


---

## Operaciones de las fases 03 a 07 y de los bloques F y G (2026-11-28)

Todas siguen **pendientes de DTO**. En la demo las escrituras devuelven `Simulated` y la pantalla avisa "Simulación" (DEC-006).
**Notas de numeración:** BE-034 y BE-045…BE-050 no se han usado. Los lotes se construyeron en paralelo y dos números se
solaparon: BE-040 y BE-041 son de **encuestas** (la lectura de perfil y visibilidad que pedía la candidatura se apoya en BE-005,
BE-006 y BE-007, y el CV como entidad es BE-057); la marca de leído de mensajes, que se propuso como BE-056, es **BE-074**.
BE-022 (contacto) añade el consentimiento de privacidad y el acuse de recibo (hoy no envía nada). BE-008 y BE-009 se amplían con
el filtro por empresa de los catálogos y con la ficha de marca (composición, paleta, tipografía, orden de bloques, logo y portada).
Esta numeración es la vigente: el código no cita BE-040/BE-041 fuera de encuestas ni BE-056 en mensajes.

### Aprendizaje (fase 04)

#### BE-026 · Progreso del catálogo por persona
- Lectura que devuelve, por curso **y solo si hay inscripción**, el total de bloques y los completados en servidor (DEC-046).
- **Permisos:** solo la propia persona. Sin inscripción no hay progreso.
- **Frontend hoy:** los bloques marcados en la sesión del navegador se suman en cliente y no viajan al servidor (`getEnrolledProgress`, `getCourseCards`).

#### BE-027 · Inscripciones y progreso por persona
- Modelo de inscripción (persona, curso, bloques completados); alta y baja de inscripción (hoy no hay acción en la UI).
- **Pregunta abierta (D5):** cómo se inscribe una persona y qué pasa con el progreso de los cursos cerrados.
- **Frontend hoy:** `data/fixtures/enrollments.ts` (`TODO(seed)`).

#### BE-028 · Aula: módulos, bloques y marcado
- Lectura de módulos y bloques (título, tipo, duración, descripción, recursos solo como nombre) · escritura "marcar bloque como hecho o no hecho".
- **Necesita:** la respuesta de escritura devuelve el progreso canónico (ids completados) y el estado de curso completado. La regla "la evaluación se abre con todos los bloques" (DEC-047) la calcula el servidor.
- **Permisos:** el aula solo devuelve contenido a quien tiene inscripción. Hoy `getClassroom` devuelve módulos también sin inscripción y solo se comprueba la cookie demo.
- **Errores:** slug desconocido (404 en detalle y aula); un fallo al marcar se muestra como error, no como éxito.
- **Frontend hoy:** `setLessonProgress` es simulación y el marcado vive en `sessionStorage`.

#### BE-029 · Credencial emitida por el programa
- Lectura de la credencial de la persona para un curso (emisor, fecha, título, curso de origen); `null` si no existe.
- **Reglas:** la UI nunca emite credenciales (DEC-048). Falta el recurso verificable del certificado si el emisor lo ofrece, y un indicador de origen para condicionar la etiqueta "Ejemplo".
- **Permisos:** solo la propia persona (como BE-015).

### Challenges y miniproyectos (fase 05)

#### BE-030 · Catálogo y detalle
- Listar con texto, empresa, tipo (`challenge` o `miniproject`) y estado; obtener por slug; listar los de una empresa; recomendados para una persona (intereses o empresas seguidas, sin puntuación).
- **Necesita:** id, slug, tipo, título, resumen, empresa (id, slug, nombre, logo, categoría), estado `open`/`soon`/`closed`, formato, plazo (nulo = "Según convocatoria") y briefing (punto de partida, entregables, cómo se revisa).
- **Permisos:** solo empresas publicadas y no ocultas por moderación (BE-064). Slug inexistente o de otro tipo → 404; lista vacía no es error.

#### BE-031 · Participación
- Unirse a un challenge (explícito: abrir la ficha nunca inscribe) · empezar un miniproyecto (idempotente).
- **Reglas:** estados `none`, `draft`, `submitted`; no se puede unir si el estado no es `open`; un envío nunca vuelve a borrador. Ya inscrito o conflicto devuelven el estado actual, no fallan.
- **Frontend hoy:** simulado en `sessionStorage` y `lib/actions/challenges.ts`.

#### BE-032 · Propuesta: borrador y envío
- Leer la propuesta propia · guardar borrador · enviar.
- **Campos:** título (120), problema y evidencia (600), propuesta (1.200), enlace opcional (https), documento opcional (BE-033) y casilla de autoría, obligatoria solo al enviar.
- **Errores:** validación por campo; el envío no debe perder lo escrito si falla.
- **Permisos:** solo la persona titular. Qué ve la empresa y cuándo: pendiente de legal.
- **Frontend hoy:** borrador en `sessionStorage`; envío simulado ("Simular entrega"); no se envía nada a ninguna empresa.

#### BE-033 · Documento de apoyo
- Subida opcional de PDF o Word (`.pdf`, `.doc`, `.docx`) de hasta 10 MB, solo en el envío; no forma parte del borrador.
- **Errores:** formato no admitido y tamaño excedido, con mensaje en el campo. **Permisos:** solo la persona titular de la propuesta.
- **Frontend hoy:** se valida en cliente y no se sube nada.

### Oportunidades y candidatura (fase 07)

#### BE-035 · Catálogo de oportunidades
- Listar las publicadas con texto (título, resumen, lugar, empresa), empresa, modalidad y tipo; orden por cierre. Necesita la lista de empresas publicadas para los selectores.
- **Permisos:** solo empresas publicadas y no ocultas por moderación (BE-064).

#### BE-036 · Detalle por slug
- Cabecera, papel en el equipo, requisitos y proceso. Nulo (404) si no existe o su empresa no está publicada.

#### BE-037 · Recomendadas para la persona
- `getRecommendedOpportunities(userId, limit)`: empresas que sigue e intereses del perfil, sin puntuación (DEC-054). Las consume el panel.

#### BE-038 · Guardar oportunidades
- Guardar y quitar por persona y oportunidad; listar las guardadas. Hoy solo `sessionStorage` (DEC-052).

#### BE-039 · Envío de candidatura
- Motivación (hasta 2.000), portfolio (http/https, hasta 300), casilla de autoría obligatoria y CV elegido (BE-057).
- **Errores:** oportunidad cerrada, duplicada, perfil no encontrado, perfil privado, fallo de envío.
- **Permisos:** solo personas `talent` con sesión; la persona consiente qué se comparte con la empresa y el perfil privado avisa antes de enviar.
- **Lectura previa:** nombre, titular, experiencia, habilidades y visibilidad salen de BE-005, BE-006 y BE-007.
- **Frontend hoy:** `submitApplication` devuelve `Simulated` (DEC-053); el borrador va por persona y oportunidad en `sessionStorage`.

### Encuestas, acceso y onboarding (fase 07)

#### BE-040 · Encuestas: galería con estado por persona
- Listar las encuestas visibles con publicador, duración, número de preguntas, estado (abierta, próxima, cerrada), participación (no empezada, en curso, completada) y elegibilidad (sigue a la empresa, interés por categoría, no elegible).
- **Necesita:** que el backend calcule elegibilidad y número de preguntas (hoy `lib/services/surveys.ts`). Campo `help` opcional por pregunta, devuelto en el detalle (BE-011).
- **Errores:** sesión caducada; lista vacía distinta de error.

#### BE-041 · Encuestas: filtros de la galería
- Buscar por texto (título, resumen y empresa, sin tildes) y por empresa (slug). **El filtro nunca cambia estados** (DEC-051); hoy se hace en memoria en `matches()`.

#### BE-042 · Acceso con credenciales reales
- Validar correo y contraseña, mensaje de credenciales incorrectas junto al campo y bloqueo por intentos. Hoy `signInAs` solo recibe la cuenta y `next`; los campos de login no llevan `name` a propósito (DEC-050).
- **Permisos:** respuesta que no distingue entre correo inexistente y contraseña errónea.

#### BE-043 · Guardar el onboarding del perfil
- Escribe nombre, titular, ubicación, presentación, primera formación (título, centro), primer puesto (rol, organización, inicio), intereses del catálogo y visibilidad. Se apoya en BE-006 y BE-007; hoy `saveOwnProfile` y `saveOwnSettings` son simulados.
- **Errores:** validación por campo. Visibilidad por defecto `private`.

#### BE-044 · Alta de cuenta
- Crear cuenta con nombre, correo, contraseña y aceptación de términos con versión; comprobar correo en uso y política de contraseña en servidor. **Sin sesión hasta completar el proceso** (verificación de correo).
- **Frontend hoy:** simulación; formación e intereses se completan después, en el perfil.

### Panel y perfil (fase 06)

#### BE-056 · Perfil: vídeo pitch
- Subir, reemplazar y eliminar; leer miniatura o URL reproducible (duración, estado de procesado).
- **Permisos:** solo el titular sube y borra; los visitantes lo ven solo si el perfil es público **y** hay consentimiento de imagen.
- **Errores:** formato o tamaño no admitido, subida incompleta, procesado fallido. **Frontend hoy:** "Subir vídeo" deshabilitado con "Próximamente".

#### BE-057 · Perfil: CV adjunto, especialidad e idiomas
- Subir, descargar y borrar el CV (PDF, tamaño máximo) · leer y guardar Especialidad e Idiomas (campos opcionales nuevos de `ProfileFormVM`, DEC-070). El CV como entidad es lo que elige la candidatura (BE-039).
- **Permisos:** como BE-056. **Frontend hoy:** adjunto deshabilitado; los campos se guardan solo en simulación.

#### BE-058 · Habilidades validadas y evidencias
- Leer habilidades validadas (fuente, nivel, fecha) y evidencias Proof of Work (categoría, título, descripción, estado, enlace). La validación va separada de las declaradas (DEC-021).
- **Permisos:** las validaciones las emite una fuente externa; la persona gestiona sus evidencias. **Frontend hoy:** ambos bloques son ejemplos rotulados.

#### BE-059 · BEWAY Score y ranking
- Leer la puntuación del titular, sus componentes y su posición. Calculada en servidor, con fecha de cálculo.
- **Permisos:** el titular ve la suya; el ranking no muestra a otras personas sin su consentimiento. "No calculada todavía" es un vacío válido. El algoritmo está sin definir: la demo no inventa cifras.

#### BE-060 · Eventos y actividad del perfil
- Listar próximos eventos (título, fecha, lugar, formato, enlace) · cifras de actividad (candidaturas enviadas, hoy sin fuente).
- **Permisos:** eventos públicos; candidaturas solo de la persona. **Frontend hoy:** `data/fixtures/events.ts` rotulado "Ejemplo".

### Admin CLH: encuestas y cursos (bloque F)

#### BE-061 · Encuestas de Admin
- Listado paginado (estado, empresa, fechas, número de respuestas) con `q`, `company` (id de empresa) y `status` · lectura completa por id (datos, audiencia, consentimiento, secciones, preguntas, respuestas) · guardar borrador, publicar y cerrar.
- **Validación en servidor** igual que `surveyErrors`: título, consentimiento si es obligatorio, al menos una audiencia, fechas coherentes, al menos una pregunta, secciones con título, enunciados, opciones con texto (mínimo dos) y escala con extremos. Slug único al crear (BE-020).
- **Errores:** `forbidden`, `invalid-survey`, `not-found`, `locked` (cambiar preguntas con respuestas; la UI lo bloquea pero no basta), `conflict` (publicar lo ya publicado o cerrado).
- **Permisos:** solo `admin`; en el Company Portal, solo su empresa. Exportar queda LATER. Amplía BE-018.

#### BE-062 · Cursos de Admin
- Listado paginado (estado, empresa por slug, formato, fecha de inicio) con `q`, `company` y `status` · lectura por id · guardar, publicar y cerrar.
- **Validación** igual que `courseErrors`: título, resumen, empresa obligatoria para publicar, duración, al menos un apartado de temario con título, resultados y requisitos sin vacíos, enlace de inscripción https.
- **Errores:** `forbidden`, `invalid-course`, `not-found`, `conflict`. **Permisos:** solo `admin`; Company Portal, solo su empresa. La credencial asociada es el indicador `grantsCredential` (DEC-010), sin plantilla. Amplía BE-019.

### Admin CLH: bloque G

#### BE-063 · Usuarios del backoffice
- Listar y buscar por nombre o usuario, filtrar por estado · detalle **sin correo ni teléfono** (DEC-074) · suspender o reactivar · cambiar roles (`talent`, `admin`).
- **Errores:** `self-action` (nadie se suspende ni se quita el rol admin a sí mismo; la UI lo desactiva y el servidor lo repite), `invalid-roles`, `forbidden`, 404.
- **Permisos:** rol `admin` en servidor. Cada acción queda en auditoría (quién, cuándo, antes y después).

#### BE-064 · Moderación de retos y oportunidades
- Estado de moderación por reto y oportunidad (`approved`, `in-review`, `hidden`), **separado** de la publicación (DEC-075). Ocultar o aprobar exige `admin`.
- **Pendiente crítico:** los catálogos públicos (BE-030, BE-035) deben respetar `hidden`; hoy ocultar no retira nada.

#### BE-065 · Cola de denuncias de la comunidad
- Listar denuncias con motivo (spam, insultos o acoso, fuera de tema, otro), objetivo (conversación o respuesta), texto, autor del contenido, fecha y estado (`open`, `hidden`, `kept`). **El denunciante no se muestra a quien modera** (DEC-076).
- **Reglas:** ocultar retira el texto de la vista pública y cierra la denuncia; mantener solo la cierra. Objetivo inexistente → error. Permiso `admin`. Enlaza con BE-053.

#### BE-066 · Reclamaciones de ficha
- Listar por estado (`pending`, `approved`, `rejected`) con empresa, solicitante, rol, pruebas y fecha · aprobar · rechazar.
- **Errores:** `reason-required` (rechazar exige motivo y se guarda en la solicitud). Aprobar transfiere la gestión de la ficha al representante: el efecto exacto se define con BE-016 y el Company Portal. Permiso `admin`.

#### BE-067 · Reportes agregados y auditoría de ficha
- Reportes: cifras de conjunto por periodo (altas, candidaturas, propuestas, intereses), **sin datos de personas concretas**; hoy rotulados "Ejemplo".
- Auditoría por ficha: entradas con fecha, actor, acción y cambios antes y después; solo `admin`; ficha inexistente → 404 por id.

### Company Portal (2026-11-28)

Todo el portal recibe la empresa de `Session.companyId` (DEC-077) y el servidor la repite en cada operación (DEC-078): una empresa ajena da 404. Rol `company`, nunca mezclado con `talent` (DEC-080). Lo de analítica, embajadores, propuestas y candidaturas es hoy **ejemplo rotulado** (DEC-079).

#### BE-068 · Ficha, encuestas y revisión con alcance empresa
- Leer y editar la ficha propia, enviarla a revisión (cola de BE-017) · listar, crear y editar las encuestas de la empresa y enviarlas a revisión (reutiliza BE-018 con `scope: company`).
- **Permisos:** representante de esa empresa; nada de publicar directo, publica Admin CLH. **Errores:** `forbidden`, 404 si la empresa no es la suya.

#### BE-069 · Cursos de la empresa
- Listar, crear y editar los cursos de la empresa (reutiliza BE-019 con `scope: company`). Mismos permisos y errores que BE-068.

#### BE-070 · Candidaturas filtradas por consentimiento
- Candidaturas a las oportunidades de la empresa con etapa (`new`, `viewed`, `interview`). Solo se devuelven las de personas que consintieron compartir su perfil con la empresa; el resto se cuenta (`hiddenWithoutConsent`) sin datos. Complementa BE-038.

#### BE-071 · Propuestas recibidas por challenge
- Propuestas de cada challenge de la empresa con autor, título, fecha y estado (`new`, `reviewed`, `shortlisted`) · cambiar el estado. Complementa BE-032.

#### BE-072 · Talento que sigue a la empresa
- Perfiles **públicos** que siguen a la empresa (nombre, titular, ubicación, aptitudes). Un perfil privado no aparece (BE-005, DEC-012).

#### BE-073 · Analítica agregada y embajadores
- Métricas del periodo y contenidos más vistos, **agregados, sin personas concretas** · embajadores de la empresa (rol, programa, estado `active` o `invited`, sesiones) con su alta y baja.

### Propuestos

#### BE-074 · Mensajes: marcar como leída
- Abrir una conversación no marca nada hoy y el no leído persiste en la demo. Hace falta una escritura o un campo de lectura por persona; el backend define quién lo marca y cuándo. Complementa BE-054 y BE-055. **Permisos:** solo la propia persona.

#### BE-075 · Notificaciones de la persona
- Listar los avisos de la cabecera (tipo, texto, destino) y marcarlos como vistos. Hoy `getNotifications()` es síncrona y sale de `data/fixtures/notifications.ts`; al conectar pasa a `async`.
- **Permisos:** solo la propia persona. El texto no incluye datos sensibles y el destino es una ruta viva.
