# Plan de integración con el backend

Cómo pasar el frontend de fixtures a la API real, **módulo a módulo**, sin tocar las pantallas. Estado: **2026-11-28**.
Complementa a [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md) (qué necesita el frontend: operaciones, datos, permisos y errores,
nunca endpoints) y a [FRONTEND_MODELS.md](FRONTEND_MODELS.md#adapters-cuando-exista-la-api) (los View Models).
El backend decide transporte, rutas y DTOs; este documento solo dice **qué cambia en el frontend** y en qué orden.

Si algo de aquí contradice al código, manda el código; avisa para corregir el documento.

## 1. Punto de partida

- **Todo lee de fixtures** en `data/fixtures/` a través de `lib/services/` (ARCHITECTURE). Las pantallas solo conocen View Models
  (`lib/models/`). `lib/adapters/` **no existe todavía**: se crea al conectar el primer módulo.
- **Toda escritura es simulada**: devuelve `Simulated` (`{ simulated: true }`) y la pantalla avisa "Simulación" (DEC-006).
  Las acciones de servidor viven en `lib/actions/` y llaman a una función de `lib/services/`.
- **El estado "de sesión" vive en `sessionStorage`** en varios almacenes del cliente (borradores de encuesta y propuesta,
  candidaturas, guardadas, seguimiento, interés, bloques marcados, respuestas y mensajes). Hay que sustituirlos por
  lecturas del servidor al conectar cada módulo (ver tabla del apartado 5).
- **La sesión es una cookie de demo** (`bw_demo`, DEC-023) que `lib/session.ts` traduce a una cuenta de `data/fixtures/accounts.ts`
  (Lucía, Marcos y Elena, del Company Portal). `proxy.ts` solo redirige de forma optimista a `/login?next=`.
- Hay **tests de dominio** en `lib/models/editor-rules.test.ts` y `lib/services/*.test.ts` (admin, challenges, opportunities):
  son la red de seguridad al cambiar un servicio.

## 2. Patrón de conexión (igual en todos los módulos)

1. **Una sola puerta por dominio**: la función de `lib/services/<dominio>.ts` conserva su **firma** y su View Model de retorno.
   Por dentro pasa de leer el fixture a llamar al backend **desde el servidor** (nunca desde el cliente, salvo lo que el backend
   exija) y a traducir la respuesta con un adapter.
2. **Adapter DTO → VM** en `lib/adapters/<dominio>.ts`: función pura, sin red, con un test por campo que el backend pueda omitir.
   Si falta un campo obligatorio del VM, el adapter decide el fallback y lo documenta en FRONTEND_MODELS (regla vigente).
3. **Escrituras**: la función `set*/save*/submit*` deja de devolver `Simulated` y devuelve el resultado real o el error tipado.
   La acción de `lib/actions/` lo traduce a mensaje junto al campo. En ese momento se **retira el aviso "Simulación"** de esa
   pantalla (y solo de esa) y se retira su almacén de `sessionStorage`.
4. **Validación**: las reglas de formulario del frontend (`surveyErrors`, `courseErrors`, límites de longitud) se mantienen como
   espejo cómodo; la autoridad es el servidor, que repite la validación y devuelve error por campo.
5. **Permisos y privacidad**: el frontend nunca decide. Cada operación se autoriza en el servidor con la sesión real
   (`getSession`), no con el `userId` que llega por parámetro. Los `userId` que hoy pasan por firma
   (`getSurveys(userId)`, `getMessageThreads(userId)`, …) pasan a salir de la sesión del servidor.
6. **404 y estados**: `null` → `notFound()` ya está resuelto en las páginas; el adapter debe mapear "no existe", "no publicada" y
   "no es tuya" al mismo `null`. Errores de red o 5xx → `error.tsx` del espacio, nunca un vacío.
7. **Fixtures**: se conservan para tests y para `/styleguide`, no como respaldo en producción. Cada fixture lleva
   `TODO(seed)`: es la lista de lo que el backend debe sembrar para que la demo siga presentable.

## 3. Resumen por módulo

| # | Módulo | Operaciones BE | Servicios y acciones (lib/) | Depende de | Fase | Riesgo |
|---|---|---|---|---|---|---|
| 1 | Sesión y roles | BE-001, 002, 003, 023, 042, 044 | `session.ts`, `auth-actions.ts`, `proxy.ts` | — | 1 | Alto: seguridad |
| 2 | Perfil y panel Talent | BE-004…007, 021, 043, 056…060 | `services/profiles.ts`, `services/dashboard.ts`, `actions/profile.ts` | 1 | 2 | Alto: privacidad |
| 3 | Empresas y fichas | BE-008, 009, 020 | `services/companies.ts` | 1 | 2 | Medio: derechos de marca |
| 4 | Seguimiento de empresas | BE-025 | `services/companies.ts`, `actions/companies.ts` | 1, 3 | 2 | Medio: visibilidad |
| 5 | Encuestas (Talent) | BE-010, 011, 012, 040, 041 | `services/surveys.ts`, `actions/surveys.ts` | 1, 3, 4 | 4 | Alto: consentimiento |
| 6 | Cursos, inscripciones, aula y credenciales | BE-013, 014, 015, 026…029 | `services/courses.ts`, `lessons.ts`, `credentials.ts`, `actions/courses.ts` | 1, 3 | 4 | Alto: evaluación y credenciales |
| 7 | Challenges y miniproyectos | BE-030…033 | `services/challenges.ts`, `actions/challenges.ts` | 1, 3, 4 | 5 | Alto: archivos y envío a empresa |
| 8 | Oportunidades y candidaturas | BE-035…039, 057 | `services/opportunities.ts`, `actions/applications.ts` | 1, 2, 3, 4 | 5 | Alto: datos personales a empresa |
| 9 | Comunidad | BE-051…053 | `services/community.ts`, `actions/community.ts` | 1, 3 | 6 | Medio: moderación |
| 10 | Mensajería | BE-054, 055, 074 | `services/messages.ts`, `actions/messages.ts` | 1 | 6 | Alto: aislamiento por persona |
| 11 | Notificaciones | BE-075 (propuesto) | `services/notifications.ts` | 1 y los módulos que notifican | 6 | Bajo |
| 12 | Admin editorial | BE-003, 016, 017, 020 | `services/editorial.ts`, `actions/editorial.ts` | 1, 3 | 3 | Alto: publica fichas |
| 13 | Admin de contenidos | BE-018, 019, 061, 062 | `services/survey-admin.ts`, `course-admin.ts`, `actions/survey-admin.ts`, `course-admin.ts` | 1, 5, 6, 12 | 4 | Medio: bloqueo con respuestas |
| 14 | Admin G | BE-063…067 | `services/admin.ts`, `actions/admin.ts` | 1, 7, 8, 9, 12 | 7 | Alto: moderación y cuentas |
| 15 | Company Portal | BE-068…073 | `services/company-portal.ts`, `actions/company-portal.ts` | 1, 12, 13, 14 (BE-066) | 7 | Alto: alcance por empresa |
| 16 | Landing y páginas públicas | BE-022, 024 | landing (A-08), `/contact` | — | 7 | Bajo |

## 4. Orden recomendado por fases

| Fase | Contenido | Por qué ahí | "Hecho" cuando |
|---|---|---|---|
| 0 | Base: cliente de API solo servidor, `lib/adapters/`, contrato de errores, entorno, retirar `DemoBar` y login demo en producción | Sin esto cada módulo reinventa la conexión | Un servicio de lectura de prueba pasa por adapter con test |
| 1 | Sesión y roles (módulo 1) | Todo lo demás necesita `userId` y roles reales | Cookie del backend, `getSession` real, guards por rol en servidor |
| 2 | Empresas y fichas (3), seguimiento (4), perfil y panel base (2) | Núcleo del producto; el resto enlaza a empresas y personas | `/companies`, ficha, `/u/[username]` y editor de perfil sobre datos reales |
| 3 | Admin editorial (12) | Sin él nadie crea ni publica las fichas reales | CLH edita, envía a revisión y publica; la ficha pública cambia |
| 4 | Encuestas (5), cursos y aula y credenciales (6) y su admin (13) | Prioridad de negocio alta (bloque E) | Una encuesta se responde de punta a punta y un curso se cursa con progreso en servidor |
| 5 | Challenges y miniproyectos (7), oportunidades y candidaturas (8) | Necesitan empresas, seguimiento y perfil | Una propuesta y una candidatura llegan a un destinatario real con consentimiento |
| 6 | Comunidad (9), mensajería (10), notificaciones (11) | Dependen de personas y empresas reales; moderación primero | Denuncia llega a la cola de moderación; bandeja aislada por persona |
| 7 | Admin G (14), Company Portal (15), landing y cifras (16), extras de perfil (vídeo, CV, score, eventos) | Cierre: supervisión y empresas como usuarias | Moderación efectiva en los catálogos públicos; empresa gestiona solo lo suyo |

Reglas de ritmo: **un módulo se conecta entero** (lectura, escritura, `sessionStorage` retirado, textos "Simulación" retirados,
404 y errores) antes de empezar el siguiente. Dos módulos de la misma fase pueden ir en paralelo si no comparten servicio.

## 5. Detalle por módulo

Convención: `archivo → función` en `lib/`. "Almacén" es el fichero de `sessionStorage` en `components/` que deja de usarse.

### 1 · Sesión y roles
- **Cambiar:**
  - `lib/session.ts → getSession`, `requireSession`, `hasRole`: leer y verificar la cookie del backend en lugar de `demoAccounts`. `Session` (`lib/models/session.ts`) no cambia.
  - `lib/auth-actions.ts → signInAs` (hoy entra como cuenta demo sin validar nada) y `signOut`: credenciales reales, mensaje de credenciales incorrectas junto al campo, cierre de sesión en servidor.
  - `proxy.ts`: mantiene la redirección optimista a `/login?next=`; la autoridad es el servidor.
  - `/signup`, `/forgot-password`: sustituir la simulación (BE-044, BE-023). `/login` añade `name` a los campos (DEC acceso: hoy no lo tienen a propósito).
  - `data/fixtures/accounts.ts`, `BEWAY_MOCK_ROLES` y `DemoBar`: solo en entornos de demo.
- **Operaciones:** BE-001, BE-002, BE-003, BE-023, BE-042 (acceso con credenciales, bloqueo por intentos), BE-044 (alta con comprobación de correo en uso y política de contraseña).
- **Adapter:** `lib/adapters/session.ts` (DTO de identidad → `Session`). Los roles del DTO se limitan a `talent`, `company`, `admin`.
- **Dependencias:** ninguna; es la base.
- **Riesgos:**
  - Cookie httpOnly; nada de tokens en `localStorage`.
  - `next` solo interno (ya se valida).
  - Respuesta idéntica exista o no el correo en recuperación y en alta (no revelar cuentas).
  - El botón "Continuar con la demo" del alta simulada debe desaparecer (decisión de producto D11 pendiente).
  - Correo verificado y onboarding completo salen del backend, no de la UI.
- **Conectado cuando:** no queda lectura de `bw_demo`; `/admin` y `/company` devuelven `forbidden` por rol real aunque se oculte el menú; el alta no crea sesión hasta verificar; los textos "Simulación" de `/signup` y `/forgot-password` ya no aparecen.

### 2 · Perfil y panel Talent
- **Cambiar:**
  - `lib/services/profiles.ts → getProfileForViewer` (BE-005), `getProfileForm`, `getPreviewCard`, `getAccountSettings` (BE-006, BE-007) y las escrituras `saveProfile`, `saveAccountSettings`; acciones `lib/actions/profile.ts → saveOwnProfile`, `saveOwnSettings`.
  - Onboarding: `app/talent/onboarding/OnboardingFlow.tsx` guarda el borrador en `sessionStorage` y cierra con `saveOwnProfile` simulado (BE-043).
  - `lib/services/dashboard.ts → getTalentDashboard` (BE-021), `getEvents`, `getProfileActivity`; `lib/completion.ts → completionOf` pasa a recibir el porcentaje del backend si este lo calcula.
  - `getValidatedSkillExamples`, `getProofOfWorkExamples`: hoy ejemplos rotulados (BE-058); solo se sustituyen cuando exista la validación real.
- **Operaciones:** BE-004, BE-005, BE-006, BE-007, BE-020 (username), BE-021, BE-043 (onboarding del perfil: nombre, titular, ubicación, presentación, primera formación y puesto, intereses y visibilidad). Extras de fase 7: BE-056 (vídeo pitch), BE-057 (CV adjunto, especialidad e idiomas), BE-058 (validaciones y evidencias), BE-059 (BEWAY Score y ranking), BE-060 (eventos y actividad).
- **Adapter:** `lib/adapters/profile.ts` (DTO → `ProfileViewVM`, `ProfileFormVM`, `AccountSettingsVM`), `lib/adapters/dashboard.ts`.
- **Dependencias:** módulo 1; el panel también compone 3, 4, 5, 6, 7 y 8 (se conecta por partes).
- **Riesgos:**
  - Un perfil privado no filtra **ningún** dato (ni nombre ni avatar, ni `<title>`); el backend devuelve "privado" sin datos.
  - Visibilidad por defecto `private` (DEC-012). Consentimiento de imagen para el vídeo (BE-056) y ranking sin exponer a otras personas (BE-059).
  - Un username antiguo da 404 (DEC-017); cambiarlo exige unicidad (BE-020).
  - Universidad aparece dos veces en el editor (DEC-070): decidir antes de fijar el DTO.
- **Conectado cuando:** el perfil propio y el público salen del backend; guardar persiste y devuelve error por campo; el borrador del onboarding vive en servidor o se descarta de forma explícita; el panel muestra datos reales o su vacío; los bloques "Ejemplo" desaparecen o siguen rotulados como tales.

### 3 · Empresas y fichas
- **Cambiar:** `lib/services/companies.ts → getCompanies` (filtros `q`, `category`, `page` en servidor), `getCompanyBySlug` (`null` = 404 sin distinguir borrador), `getCompanyCategories`, `getCompanyRefs`, `getCompanyDirectory`, `getCompaniesByInterests`. Las 17 fichas de marca salen de `data/fixtures/brands.ts` (composición, paleta, tipografía, orden de bloques).
- **Operaciones:** BE-008, BE-009 (la ficha de marca necesita composición, paleta, tipografía, altura del hero, orden real de bloques, menú local, portada y logo), BE-009-assets, BE-020 (slug único y redirección).
- **Adapter:** `lib/adapters/company.ts` (DTO → `CompanyCardVM`, `CompanyDetailVM`, `CompanyRefVM`).
- **Dependencias:** módulo 1 (viewer). Las cifras y enlaces de los bloques de la ficha dependen de que existan los catálogos de 5, 6, 7 y 8 con `?company=<slug>` (BE-008).
- **Riesgos:**
  - Solo fichas publicadas en público; borrador y archivada dan 404 (C-04).
  - Los hex de las 17 marcas viven en el fixture (DEC-061): si el backend los sirve, siguen entrando como variables CSS desde datos, nunca como literales de componente.
  - Logos y portadas reales necesitan permiso de uso de marca antes de publicar (D7, DEC-043); hoy son placeholders.
  - Aviso de ficha desactualizada a los 180 días (`STALE_AFTER_DAYS`) pasa a `lastReviewedAt` del backend.
- **Conectado cuando:** el directorio, las fichas genéricas y las 17 de marca salen del backend; 27 publicadas, filtros y paginación en servidor; un slug de borrador da 404 igual que uno inexistente.

### 4 · Seguimiento de empresas
- **Cambiar:** `lib/services/companies.ts → setCompanyFollowing`, `getFollowingIds`, `getFollowedCompanies`; `lib/actions/companies.ts → setFollowing`; retirar `components/company/follow-store.ts`.
- **Operaciones:** BE-025 (seguir, dejar de seguir, listar las que sigue la persona, saber si sigue una ficha).
- **Adapter:** el de empresas (módulo 3); la lista de seguidas devuelve `CompanyCardVM`.
- **Dependencias:** módulos 1 y 3. Alimenta la elegibilidad de encuestas (5), las recomendaciones de oportunidades y challenges (7, 8) y "Empresas para ti" del panel.
- **Riesgos:** la lista "Empresas que sigues" solo la ve su titular (privacidad); si la empresa puede ver quién la sigue lo decide legal (LQ-03, LQ-05). El cambio de seguimiento altera la elegibilidad de encuestas: probar ambos sentidos.
- **Conectado cuando:** seguir persiste entre sesiones y dispositivos; el perfil propio muestra las seguidas y el público no.

### 5 · Encuestas (Talent)
- **Cambiar:** `lib/services/surveys.ts → getSurveys(userId)` (BE-010, BE-040: estado por persona y elegibilidad), `getSurveyPage(slug, userId)` (BE-011), `submitSurvey` (BE-012); el filtro en memoria `matches()` pasa al servidor (BE-041, `?q=` y `?company=`). `lib/actions/surveys.ts → submitSurveyAnswers`. Retirar `components/survey/survey-store.ts` (borrador y completadas), usado por `SurveyList.tsx` y `SurveyRunner.tsx`.
- **Operaciones:** BE-010, BE-011, BE-012 (guardar y leer borrador por persona y encuesta; enviar), BE-040, BE-041, y el campo `help` de cada pregunta.
- **Adapter:** `lib/adapters/survey.ts` (DTO → `SurveySummaryVM`, `SurveyPageVM`, respuestas).
- **Dependencias:** 1, 3 y 4 (elegibilidad por seguimiento e intereses).
- **Riesgos:**
  - **Consentimiento**: el consentimiento mostrado en la intro se guarda con su versión y fecha al enviar; sin consentimiento no se empieza.
  - Elegibilidad y número de preguntas calculados en servidor; el filtro nunca cambia estados (DEC-016 de encuestas).
  - El borrador del navegador hoy manda sobre el del servidor: definir la regla de conflicto.
  - Enviada es definitivo: una encuesta enviada nunca vuelve a borrador.
  - Quién ve las respuestas (solo agregadas a la empresa) es decisión legal (LQ-05, LQ-07).
- **Conectado cuando:** una encuesta se responde de punta a punta y aparece en Completadas desde cualquier dispositivo; el aviso "Simulación: no hemos guardado tus respuestas" ya no existe; el estado vacío y el error se distinguen.

### 6 · Cursos, inscripciones, aula y credenciales
- **Cambiar:**
  - `lib/services/courses.ts → getCourses`, `getCourseCards(userId, filter)`, `getCourseCompanies`, `getCourseBySlug` (BE-013, BE-014) y `setCourseInterest`.
  - `lib/services/lessons.ts → getClassroom(userId, slug)`, `getEnrolledProgress(userId)` (BE-026, BE-027, BE-028) y `setLessonProgress`; `lib/actions/courses.ts → setInterest`, `setLessonDone`.
  - `lib/services/credentials.ts → getCredentials`, `getCourseCredential` (BE-015, BE-029).
  - Retirar `components/course/course-store.ts` (bloques marcados e interés). `data/fixtures/enrollments.ts` es `TODO(seed)`.
- **Operaciones:** BE-013, BE-014, BE-015, BE-026 (progreso por curso solo con inscripción), BE-027 (inscripciones y progreso; alta y baja que hoy no existen en la UI), BE-028 (aula y marcado, devuelve el progreso canónico), BE-029 (credencial emitida por el programa), interés en un curso.
- **Adapter:** `lib/adapters/course.ts`, `lesson.ts`, `credential.ts`.
- **Dependencias:** 1 y 3.
- **Riesgos:**
  - **La evaluación se decide en servidor**: hoy el cliente suma bloques de servidor y de sesión (DEC-047). Con backend, el estado "completado" y la apertura de la evaluación vienen del servidor.
  - El aula solo devuelve contenido a quien está inscrito; hoy `getClassroom` devuelve módulos también sin inscripción (el temario del detalle depende de ello).
  - Las credenciales nunca se emiten desde la UI (DEC-048); la etiqueta "Ejemplo" se condiciona a un indicador de origen que el DTO debe traer.
  - Pregunta abierta D5: cómo se inscribe una persona y qué pasa con el progreso de los cursos cerrados.
  - Un fallo al marcar un bloque debe mostrar error, no éxito.
- **Conectado cuando:** el progreso sobrevive al cierre de la pestaña; la evaluación se abre por decisión del servidor; la acreditación aparece solo si el backend devuelve una credencial; "Simulación" fuera de aula, interés y marcado.

### 7 · Challenges y miniproyectos
- **Cambiar:** `lib/services/challenges.ts → getChallenges`, `getChallengeBySlug(slug, userId)`, `getChallengesByCompany`, `getRecommendedChallenges` (BE-030); `joinChallenge`, `startMiniproject` (BE-031); `getProposal`, `saveProposal`, `submitProposal` (BE-032). `lib/actions/challenges.ts → joinChallengeAction`, `saveProposalAction`, `submitProposalAction`, `startMiniprojectAction`. Retirar `components/challenge/challenge-store.ts` y el borrador de `ProposalForm.tsx`.
- **Operaciones:** BE-030, BE-031 (unirse explícito e idempotente; entrar nunca inscribe), BE-032, BE-033 (documento PDF o Word de hasta 10 MB, solo al enviar).
- **Adapter:** `lib/adapters/challenge.ts` (`ChallengeVM` lleva `CompanyRefVM`, no `companySlug`).
- **Dependencias:** 1, 3 y 4 (recomendados por seguidas e intereses). Los catálogos respetan la moderación de Admin G (BE-064) cuando exista.
- **Riesgos:**
  - Subida de archivos: validar tipo y tamaño en servidor, análisis de malware, solo accesible por el titular.
  - Autoría obligatoria solo al enviar; el envío no debe perder lo escrito si falla.
  - Qué ve la empresa de una propuesta y cuándo: consentimiento (LQ por definir). Cambiar los textos "Simular entrega" y la casilla de "Simulación" (D9, fase 05).
  - "Continuar proyecto" apunta a `#briefing` porque no hay vista de actividad.
- **Conectado cuando:** unirse y empezar persisten; el borrador se guarda en servidor; el envío con documento llega a un destinatario real; un reto oculto por moderación desaparece del catálogo.

### 8 · Oportunidades y candidaturas
- **Cambiar:** `lib/services/opportunities.ts → getOpportunities` (BE-035), `getOpportunityBySlug` (BE-036), `getOpportunitiesByCompany`, `getRecommendedOpportunities` (BE-037), `submitApplication` (BE-039). `lib/actions/applications.ts → submitApplicationForm`. Guardadas (BE-038): retirar `components/opportunity/opportunity-store.ts`; el borrador y la marca de candidatura simulada viven en `components/apply/ApplicationFlow.tsx`.
- **Operaciones:** BE-035, BE-036, BE-037, BE-038, BE-039 (motivación hasta 2.000, portfolio https hasta 300, casilla de autoría, CV elegido, consentimiento), lectura de perfil y visibilidad para la candidatura (apoyada en BE-005, BE-006, BE-007), BE-057 (CV como entidad).
- **Adapter:** `lib/adapters/opportunity.ts`.
- **Dependencias:** 1, 2 (perfil y CV), 3 y 4. Moderación de Admin G (BE-064).
- **Riesgos:**
  - **Datos personales hacia la empresa**: el perfil privado avisa antes de enviar; sin consentimiento real no sale nada.
  - Errores a cubrir: oportunidad cerrada, duplicada, perfil no encontrado, perfil privado, fallo de envío.
  - Oportunidades de empresas no publicadas dan 404.
  - Quién de la empresa ve las candidaturas: Company Portal (módulo 15), todavía sin definir.
- **Conectado cuando:** guardadas persisten; una candidatura llega a la empresa con consentimiento y una duplicada se rechaza con mensaje; "Candidatura simulada" ya no existe.

### 9 · Comunidad
- **Cambiar:** `lib/services/community.ts → getCommunityTopics({ q, company })` (BE-051), `getCommunityThread(slug)` (BE-052); `lib/actions/community.ts → replyToTopic`, `reportContent` (BE-053). Retirar las respuestas guardadas en `sessionStorage` (DEC-066).
- **Operaciones:** BE-051, BE-052 (respuesta de 1 a 2.000 caracteres que devuelve la respuesta creada), BE-053.
- **Adapter:** `lib/adapters/community.ts`.
- **Dependencias:** 1 y 3. La cola de denuncias llega con Admin G (BE-065).
- **Riesgos:** moderación previa y límite de frecuencia (pendiente de producto); denuncia repetida (idempotencia) y denunciar lo propio (el servidor debe rechazarlo); quien denuncia no ve quién más denunció; no mostrar datos personales reales; ocultar contenido solo tras decisión de moderación.
- **Conectado cuando:** una respuesta la ve otra persona; una denuncia aparece en `/admin/community`; el texto oculto desaparece de la vista pública.

### 10 · Mensajería
- **Cambiar:** `lib/services/messages.ts → getMessageThreads(userId)` (BE-054), `getMessageThread(id, userId)` (BE-055); `lib/actions/messages.ts → sendMessage`. Retirar los mensajes de `sessionStorage` (DEC-066).
- **Operaciones:** BE-054, BE-055 (1 a 2.000 caracteres, sin adjuntos), BE-074 (marcar como leída; propuesto, hoy abrir una conversación no marca nada).
- **Adapter:** `lib/adapters/message.ts`.
- **Dependencias:** módulo 1. Quién puede iniciar una conversación nueva queda fuera (pendiente de producto).
- **Riesgos:** el aislamiento por persona lo aplica el backend, no solo la UI (DEC-067: otro id da 404, no 403); el contador de no leídos nunca se calcula para otra persona.
- **Conectado cuando:** dos cuentas reales se intercambian mensajes y cada una ve solo los suyos; Marcos mantiene la bandeja vacía en los datos de prueba.

### 11 · Notificaciones
- **Cambiar:** `lib/services/notifications.ts → getNotifications()`, hoy **síncrona** y sobre `data/fixtures/notifications.ts`; la ventana está en `components/shells/AccountMenus.tsx`. Pasa a `async` y el consumidor se adapta.
- **Operaciones:** BE-075 (propuesto): listar notificaciones de la persona y marcarlas como vistas. Hoy no hay BE asignado en el handoff.
- **Adapter:** `lib/adapters/notification.ts` (tipo → icono y destino, como hoy).
- **Dependencias:** módulo 1 y los módulos que generan avisos (encuestas, cursos, perfil, mensajes).
- **Riesgos:** el texto no debe incluir datos sensibles; el destino debe ser una ruta viva.
- **Conectado cuando:** la ventana de la cabecera muestra avisos reales y el contador baja al verlos.

### 12 · Admin editorial (F)
- **Cambiar:** `lib/services/editorial.ts → getAdminCompanies`, `getEditorCompany`, `getReviewQueue`, `getReview` (lecturas) y `saveCompanyDraft`, `sendCompanyToReview`, `approveReview`, `requestReviewChanges`; acciones `lib/actions/editorial.ts → saveDraft`, `sendToReview`, `approveAndPublish`, `requestChanges`. **Atajo conocido**: `editorial.ts` lee `companyRecords` directamente del fixture porque `services/companies.ts` solo expone publicadas; al llegar BE-016 se sustituye por una lectura de admin con borradores y archivadas.
- **Operaciones:** BE-003 (rol admin y auditoría de cada escritura), BE-016 (lista, detalle por id `cmp-…`, guardar borrador, enviar a revisión), BE-017 (cola, aprobar y publicar, pedir cambios con comentario obligatorio), BE-020.
- **Adapter:** `lib/adapters/editorial.ts` (`CompanyEditorVM`, `ReviewVM`, `ReviewDetailVM`).
- **Dependencias:** 1 y 3 (publicar cambia la ficha pública de BE-009).
- **Riesgos:** rol `admin` comprobado en servidor en cada acción; conflicto si dos personas editan a la vez (no modelado); la ficha pública no debe cambiar hasta aprobar; nada de auditoría en rutas públicas; el editor lo reutilizará el Company Portal (`CompanyEditor` recibe `scope` y acciones por props).
- **Conectado cuando:** una ficha editada, enviada y aprobada cambia en `/companies/[slug]`; cada escritura deja registro de quién, qué y cuándo.

### 13 · Admin de contenidos (encuestas y cursos)
- **Cambiar:** `lib/services/survey-admin.ts → getPublishers`, `getAdminSurveys`, `getAdminSurvey`, `saveSurveyDraft`, `publishSurvey`, `closeSurvey`; `lib/services/course-admin.ts → getCoursePublishers`, `getAdminCourses`, `getAdminCourse`, `saveCourseDraft`, `publishCourse`, `closeCourse`; acciones `lib/actions/survey-admin.ts → saveSurvey`, `publishSurveyAction`, `closeSurveyAction` y `lib/actions/course-admin.ts → saveCourse`, `publishCourseAction`, `closeCourseAction`. Los editores están en `components/survey/editor` y `components/course/editor`. Hoy los borradores nuevos existen solo en fixtures.
- **Operaciones:** BE-018, BE-019, BE-061 (encuestas: listado paginado, lectura por id, guardar, publicar, cerrar), BE-062 (cursos: lo mismo), BE-020 (slug único al crear).
- **Adapter:** `lib/adapters/survey-admin.ts`, `lib/adapters/course-admin.ts`.
- **Dependencias:** 1, 12 y los catálogos que lo consumen (5 y 6): publicar aquí debe aparecer allí.
- **Riesgos:** el servidor impide cambiar secciones y preguntas cuando hay respuestas (`locked`); `surveyErrors` y `courseErrors` se mantienen como espejo; el filtro de empresa usa id en encuestas (`?company=<id>`) y slug en cursos; el scope `company` solo ve lo suyo (Company Portal).
- **Conectado cuando:** crear, editar, publicar y cerrar cambia el catálogo de Talent; una encuesta con respuestas no deja cambiar preguntas aunque la UI se salte.

### 14 · Admin G (usuarios, moderación, denuncias, reclamaciones, reportes, auditoría)
- **Cambiar:** `lib/services/admin.ts → getAdminUsers`, `getAdminUser`, `getAdminChallenges`, `getAdminOpportunities`, `getCommunityReports`, `getClaims`, `getAdminReports`, `getCompanyAudit` y las escrituras `setUserSuspended`, `setUserRoles`, `setContentModeration`, `setReportDecision`, `setClaimDecision`; acciones `lib/actions/admin.ts → suspendUser`, `changeUserRoles`, `moderateContent`, `decideReport`, `decideClaim`.
- **Operaciones:** BE-063 (usuarios), BE-064 (moderación de retos y oportunidades), BE-065 (cola de denuncias), BE-066 (reclamaciones de ficha), BE-067 (reportes agregados y auditoría de ficha), BE-003.
- **Adapter:** `lib/adapters/admin.ts`.
- **Dependencias:** 1; 7 y 8 (moderación), 9 (denuncias), 12 (auditoría), 15 (aprobar una reclamación transfiere la gestión de la ficha).
- **Riesgos:**
  - Cuentas sin correo ni teléfono, tampoco en el DTO; nadie se suspende ni se quita el rol admin a sí mismo (`self-action`, también en servidor).
  - **Hoy ocultar no retira nada del catálogo público**: `getChallenges`, `getOpportunities` y los hilos de comunidad deben filtrar por moderación (BE-064, BE-065).
  - El denunciante no se muestra a quien modera; rechazar una reclamación exige motivo; los reportes son agregados y rotulados "Ejemplo" hasta que haya datos reales (evitar reidentificar con grupos pequeños).
- **Conectado cuando:** suspender una cuenta cierra su acceso; ocultar un reto o un texto lo retira de la vista pública; la auditoría de una ficha lista cambios reales.

### 15 · Company Portal
- **Estado:** hecho en demo (2026-11-28): `app/company/**` con la cuenta demo "Elena" (Datalia), BE-068…BE-073, DEC-077…DEC-080.
- **Cambiar:** `lib/services/company-portal.ts` (única puerta, todas las funciones reciben `companyId`): `getPortalCompany`, `getPortalSurveys`, `getPortalSurvey`, `getPortalCourses`, `getPortalCourse`, `getPortalChallenges`, `getPortalOpportunities`, `getPortalTalent`, `getPortalAmbassadors`, `getPortalAnalytics`, `getPortalSummary`; acciones `lib/actions/company-portal.ts` (`saveCompanyProfile`, `sendCompanyProfile`, `savePortalSurvey`, `publishPortalSurvey`, `closePortalSurvey`, `savePortalCourse`, `publishPortalCourse`, `closePortalCourse`). `lib/company-session.ts → requireCompanyId` pasa a leer la empresa del token. Fixture `data/fixtures/company-portal.ts`; modelos `lib/models/company-portal.ts`.
- **Operaciones:** BE-068 (ficha, encuestas y revisión), BE-069 (cursos), BE-070 (candidaturas con consentimiento), BE-071 (propuestas), BE-072 (talento que sigue), BE-073 (analítica y embajadores), BE-003.
- **Adapter:** `lib/adapters/company-portal.ts`. Reutiliza los de editorial, encuestas y cursos (módulos 12 y 13) con `scope: company` (DEC-016, DEC-072).
- **Dependencias:** 1 (rol `company` y `companyId` en la sesión, DEC-077), 12, 13, 8 (candidaturas), 7 (propuestas), 14 (BE-066: la reclamación aprobada concede la gestión).
- **Riesgos:** el alcance es **siempre una sola empresa** y el servidor lo aplica en cada operación (DEC-078); 404 y no "sin acceso" para otra empresa; las candidaturas solo muestran a quien consintió; talento solo con perfil público; la analítica es agregada y hoy es ejemplo rotulado (DEC-079). Talent y Company no se mezclan (DEC-080).
- **Conectado cuando:** una empresa edita y envía a revisión solo lo suyo y no puede abrir el recurso de otra aunque conozca el id; los rótulos "ejemplo" desaparecen donde haya datos reales.

### 16 · Landing y páginas públicas
- **Cambiar:** cifras de la landing (A-08): la bienvenida ya no las muestra; `homeStats` queda en `data/fixtures/landing.ts` solo para la guía de estilo. Si vuelven, crear `getPublicStats()` con `PublicStatsVM` y conectar BE-024 (si una cifra no llega, la tarjeta no se pinta). `/contact`: BE-022 (nombre, correo, motivo, mensaje de hasta 2.000 y consentimiento de privacidad) con acuse de recibo. `/privacy` y `/terms` siguen en borrador hasta la revisión legal (L-XX y LQ pendientes).
- **Adapter:** `lib/adapters/stats.ts`.
- **Riesgos:** las cifras no pueden contradecir el perfil privado por defecto (DEC-012); el formulario de contacto trata datos personales: consentimiento y retención por definir con legal.
- **Conectado cuando:** las cifras salen del backend y `/contact` entrega el mensaje con acuse real.

## 6. Almacenes de `sessionStorage` a retirar

| Almacén (`components/`) | Qué guarda hoy | Módulo | Sustituye |
|---|---|---|---|
| `survey/survey-store.ts` | borrador y encuestas completadas | 5 | BE-012 |
| `course/course-store.ts` | bloques marcados e interés | 6 | BE-028, interés |
| `challenge/challenge-store.ts` | participación y borrador de propuesta | 7 | BE-031, BE-032 |
| `opportunity/opportunity-store.ts` | guardadas, borrador y candidatura simulada | 8 | BE-038, BE-039 |
| `company/follow-store.ts` | seguimiento | 4 | BE-025 |
| `demo-store.ts` | utilidad común de los anteriores y de comunidad y mensajes | 9, 10 | BE-052, BE-055 |
| `app/talent/onboarding/OnboardingFlow.tsx` | borrador del onboarding | 2 | BE-043 |

## 7. Textos "Simulación" que desaparecen al conectar

Cada módulo retira su aviso al cerrarse, no antes. Se buscan con `Simulaci` en `app/` y `components/`; los casos que cambian el
texto del botón son "Simular entrega" (challenges), "Simular envío" (candidatura) y la casilla de simulación de la propuesta. Las
etiquetas "Ejemplo" de bloques sin fuente (score, eventos, validaciones, reportes) se mantienen hasta que su BE exista.

## 8. Criterio global de "conectado"

Un módulo está conectado cuando se cumplen **todas**:

- [ ] Sus servicios llaman al backend desde el servidor y devuelven el mismo View Model; sin lectura de fixtures fuera de tests.
- [ ] Cada DTO pasa por un adapter con test; los campos opcionales tienen fallback documentado.
- [ ] Ninguna escritura devuelve `Simulated`; los errores del servidor salen junto al campo o en un `Alert`, sin perder lo escrito.
- [ ] Sus almacenes de `sessionStorage` están retirados y sus textos "Simulación" también.
- [ ] El `userId` y los roles salen de la sesión del servidor; probado con una cuenta sin permiso (403/404 sin filtrar datos).
- [ ] 404, vacío, error y sin acceso distinguidos; lo privado no aparece en pantallas públicas ni en metadatos.
- [ ] Consentimientos y textos legales del módulo aprobados (LEGAL_REQUESTS) o el módulo permanece detrás de aviso.
- [ ] `npm run typecheck`, `npm run build` y los tests de `lib/` pasan; probado en claro y oscuro.
- [ ] BACKEND_HANDOFF, ROUTES, FRONTEND_MODELS, DECISIONS y CHANGELOG actualizados; la fila del módulo en la tabla 3 marcada como conectada.
