# MaylethOS XP

> Un escritorio al estilo de Windows XP en el que cada ventana funciona con una API real en Spring Boot.

[![Backend CI](https://img.shields.io/github/actions/workflow/status/may-leth/maylethos/backend-ci.yml?branch=dev&label=Backend%20CI&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/may-leth/maylethos/actions/workflows/backend-ci.yml?query=branch%3Adev)
[![Frontend CI](https://img.shields.io/github/actions/workflow/status/may-leth/maylethos/frontend-ci.yml?branch=dev&label=Frontend%20CI&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/may-leth/maylethos/actions/workflows/frontend-ci.yml?query=branch%3Adev)
[![Estado de la API](https://img.shields.io/website?url=https%3A%2F%2Fmaylethos-api.onrender.com%2Factuator%2Fhealth%2Fliveness&label=API&up_message=online&down_message=dormida&logo=render&logoColor=white&style=flat-square)](https://maylethos-api.onrender.com/api/me)
[![Último commit](https://img.shields.io/github/last-commit/may-leth/maylethos/dev?label=%C3%BAltimo%20commit&style=flat-square)](https://github.com/may-leth/maylethos/commits/dev)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?style=flat-square&logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)

![Java](https://img.shields.io/badge/Java_21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![OpenAPI](https://img.shields.io/badge/OpenAPI_3.1-6BA539?style=for-the-badge&logo=openapiinitiative&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

🇬🇧 [Read in English](README.md)

## Índice

1. [Pruébala](#pruébala)
2. [Sobre el proyecto](#sobre-el-proyecto)
3. [Arquitectura](#arquitectura)
4. [Stack tecnológico](#stack-tecnológico)
5. [API](#api)
6. [Cómo ejecutarlo](#cómo-ejecutarlo)
7. [Configuración](#configuración)
8. [Estrategia de tests](#estrategia-de-tests)
9. [Decisiones técnicas](#decisiones-técnicas)
10. [Cómo trabajo](#cómo-trabajo)
11. [Hoja de ruta](#hoja-de-ruta)
12. [Autora](#autora)

## Pruébala

**Abre el escritorio: [maylethos.onrender.com](https://maylethos.onrender.com)**

La pantalla de arranque te acompaña mientras despierta la API. Después, abre *Proyectos* para ver mis proyectos o *Contacta conmigo* para enviarme un mensaje que llega de verdad a mi correo. En *MayChat* puedes conocerme mejor o mandarme un zumbido que me llega al correo, el *Símbolo del sistema* esconde algunos comandos y el *Buscabugs* es un buscaminas con ranking público. El escritorio habla español e inglés (se cambia junto al reloj) y también funciona en el móvil.

La API también es pública:

| Endpoint | Qué devuelve |
|---|---|
| [`/api/me`](https://maylethos-api.onrender.com/api/me) | Mi perfil |
| [`/api/projects`](https://maylethos-api.onrender.com/api/projects) | Los proyectos de mi portfolio |
| [`/api/projects/document-heartbeat`](https://maylethos-api.onrender.com/api/projects/document-heartbeat) | Un proyecto en detalle |
| [`/api/bugsweeper/scores`](https://maylethos-api.onrender.com/api/bugsweeper/scores) | El top 10 del Buscabugs |

> **Puede estar dormida.** La API corre en una instancia gratuita que se duerme tras 15 minutos sin tráfico. La primera petición la despierta y tarda alrededor de un minuto; las siguientes son inmediatas.

Las respuestas salen en español por defecto. Para pedirlas en inglés, usa la cabecera `Accept-Language`:

```bash
curl -H "Accept-Language: en" https://maylethos-api.onrender.com/api/me
```

Toda la API está descrita en el contrato OpenAPI: [`api/openapi.yaml`](api/openapi.yaml).

## Sobre el proyecto

La mayoría de los portfolios son una página estática que se olvida en cinco minutos. MaylethOS XP es un escritorio retro inspirado en Windows XP y Messenger: los proyectos se abren en ventanas, un chat al estilo Messenger te cuenta cosas de mí y un cliente de correo me envía un mensaje.

Elegí Windows XP por dos motivos. Me inspiraron otros portfolios con estética de Windows 98, pero sobre todo fue con XP, de pequeña, cuando descubrí que me encantaban los ordenadores. Este escritorio es un homenaje a ese momento.

Detrás del escritorio hay un backend real, construido como lo construiría en un trabajo: contract-first, modular, probado contra bases de datos reales, desplegado con entrega continua y diseñado pensando en la privacidad.

También quería que este portfolio fuera parte de mi aprendizaje y no solo un escaparate. Cada ventana es una excusa para probar algo nuevo, y me lo he pasado genial añadiéndole cosas.

Este repositorio es un monorepo:

| Carpeta | Contenido |
|---|---|
| [`api/`](api) | Contrato OpenAPI, la única fuente de verdad de la API |
| [`backend/`](backend) | API en Spring Boot |
| [`frontend/`](frontend) | Escritorio en React |

## Arquitectura

El backend es un **monolito modular** construido con Spring Modulith. Cada módulo es dueño de sus datos y no expone nada interno; un test verifica esos límites en cada pull request.

```mermaid
flowchart LR
    Client["Cliente"]

    subgraph API["API Spring Boot"]
        Profile["profile"]
        Projects["projects"]
        Contact["contact"]
        Buzz["buzz"]
        Bugsweeper["bugsweeper"]
        Listener["listener de email"]
        Shared["shared"]
    end

    Config[("configuración")]
    PG[("PostgreSQL")]
    Redis[("Redis")]
    SMTP["SMTP (Resend)"]

    Client -- "GET /api/me" --> Profile
    Client -- "GET /api/projects" --> Projects
    Client -- "POST /api/contact" --> Contact
    Client -- "POST /api/buzz" --> Buzz
    Client -- "/api/bugsweeper" --> Bugsweeper
    Profile --> Config
    Projects --> PG
    Contact -- "límite de envíos" --> Redis
    Contact -- "mensaje + evento" --> PG
    Contact -. "tras el commit" .-> Listener
    Buzz -- "límite de envíos" --> Redis
    Buzz -. "evento" .-> Listener
    Bugsweeper -- "partidas + límite" --> Redis
    Bugsweeper -- "mejores tiempos" --> PG
    Listener --> SMTP
    Profile & Projects & Contact & Buzz & Bugsweeper --> Shared
```

| Módulo | Responsabilidad |
|---|---|
| `profile` | Perfil a partir de configuración validada |
| `projects` | Proyectos, decisiones y vídeos desde PostgreSQL |
| `contact` | Formulario de contacto: antispam, límite de envíos, guardado, email y borrado |
| `buzz` | Zumbido de MayChat: límites de envío y un email sin datos de quien lo manda |
| `bugsweeper` | Partidas del Buscabugs cronometradas por el servidor, motes y ranking |
| `shared` | Resolución del idioma, textos bilingües y el limitador de Redis |

El escritorio es una aplicación React de una sola página. Cada ventana es un componente, las llamadas a la API están en `src/api` y en el navegador no hay ningún secreto: la única configuración es la URL pública de la API.

En producción, el escritorio es un sitio estático, y la API y sus servicios están en Frankfurt para que los datos personales se queden en la UE:

```mermaid
flowchart LR
    GitHub["GitHub (main)"] -- "cuando pasa la CI" --> Web["Render<br/>sitio estático"]
    GitHub -- "cuando pasa la CI" --> Render["Render<br/>imagen Docker"]
    Web -. "el navegador llama a la API (CORS)" .-> Render
    Render --> Neon[("Neon<br/>PostgreSQL")]
    Render --> Upstash[("Upstash<br/>Redis")]
    Render --> Resend["Resend<br/>email"]
```

## Stack tecnológico

| Área | Tecnología |
|---|---|
| Lenguaje | Java 21 (records, switch expressions, text blocks) |
| Framework | Spring Boot 4 (Web MVC, Data JPA, Data Redis, Mail, Validation, Actuator) |
| Arquitectura | Spring Modulith (módulos, registro de publicación de eventos) |
| API | OpenAPI 3.1, contract-first con OpenAPI Generator |
| Datos | PostgreSQL 17, Flyway, Hibernate 7, Redis |
| Tests del backend | JUnit 5, Mockito, AssertJ, MockMvcTester, Testcontainers, JaCoCo |
| Frontend | React 19, TypeScript 6, Vite 8, CSS Modules |
| Tests del frontend | Vitest, Testing Library, jsdom, cobertura con V8 |
| Estilo de código | ESLint, Prettier, EditorConfig |
| Contenedores | Docker (multi-stage, sin root, Class Data Sharing), Docker Compose, Mailpit |
| CI/CD | GitHub Actions, Render (despliega desde `main` cuando pasa la CI) |
| Seguridad | Dependabot, CodeQL, secret scanning con push protection |

## API

| Método | Endpoint | Descripción | Respuestas |
|---|---|---|---|
| `GET` | `/api/me` | Perfil | `200` |
| `GET` | `/api/projects` | Proyectos, en el orden que he elegido | `200` |
| `GET` | `/api/projects/{slug}` | Detalle del proyecto, decisiones y vídeos | `200` · `404` |
| `POST` | `/api/contact` | Me envía un mensaje | `202` · `400` · `429` con `Retry-After` |
| `POST` | `/api/buzz` | Me envía un zumbido de MayChat | `202` · `429` con `Retry-After` |
| `POST` | `/api/bugsweeper/games` | Empieza una partida del Buscabugs | `201` · `429` |
| `POST` | `/api/bugsweeper/games/{gameId}/finish` | Termina una partida ganada; el servidor mide el tiempo | `200` · `404` · `409` |
| `POST` | `/api/bugsweeper/games/{gameId}/score` | Guarda el tiempo con un mote | `201` · `400` · `404` · `409` · `429` |
| `GET` | `/api/bugsweeper/scores` | Ranking top 10 | `200` |

Todos los errores usan `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)):

```json
{
  "title": "Project not found",
  "status": 404,
  "detail": "Project 'unknown-project' not found"
}
```

## Cómo ejecutarlo

**Requisitos:** Java 21, Docker y Node.js 26.

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

Spring Boot levanta PostgreSQL, Redis y [Mailpit](https://mailpit.axllent.org) con Docker Compose. La API queda en `http://localhost:8080`, y todos los emails que envía el formulario de contacto aparecen en Mailpit, en `http://localhost:8025`. No se envía nada de verdad.

Para lanzar los tests (con Docker arrancado):

```bash
./mvnw clean verify
```

Para construir la imagen de producción, desde la raíz del repositorio:

```bash
docker build -f backend/Dockerfile -t maylethos-api .
```

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

El escritorio se abre en `http://localhost:5173` y llama a la API local en `http://localhost:8080`. Si ese puerto está ocupado, arranca la API con otro `PORT` y apunta el escritorio a ella en `frontend/.env.local`, que git ignora:

```
VITE_API_URL=http://localhost:8081
```

O, en PowerShell, sin crear el archivo (cada uno en su terminal):

```powershell
$env:PORT="8081"; ./mvnw spring-boot:run
$env:VITE_API_URL="http://localhost:8081"; npm run dev
```

Para pasar las mismas comprobaciones que la CI:

```bash
npm run lint
npm run format:check
npm run coverage
npm run build
```

## Configuración

Todo se configura con variables de entorno, así que en el repositorio no hay ninguna credencial. En local, los valores por defecto funcionan con Docker Compose.

| Variable | Descripción |
|---|---|
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | Conexión a PostgreSQL |
| `SPRING_DATA_REDIS_URL` | URL de Redis (`rediss://` para TLS) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_STARTTLS` | Servidor SMTP |
| `CONTACT_NOTIFICATION_RECIPIENT`, `CONTACT_NOTIFICATION_SENDER` | Quién recibe los emails de contacto, y desde qué dirección |
| `CORS_ALLOWED_ORIGINS` | Orígenes web que pueden llamar a la API, separados por comas (`http://localhost:5173` por defecto) |
| `PORT` | Puerto HTTP (8080 por defecto) |

Los límites del formulario de contacto (3 mensajes por hora por cliente) y el plazo de borrado (30 días) están en [`application.yaml`](backend/src/main/resources/application.yaml).

El escritorio lee una sola variable, `VITE_API_URL`, de [`frontend/.env`](frontend/.env) en local y de [`frontend/.env.production`](frontend/.env.production) al desplegarse. Termina dentro del JavaScript público, así que nunca contiene secretos.

## Estrategia de tests

* **Tests unitarios** (JUnit 5, Mockito) donde hay lógica de decisión: el campo trampa, el límite de envíos y el contenido del email.
* **Tests de integración** (Testcontainers) contra PostgreSQL y Redis reales: lo que un mock no puede demostrar, como el script atómico de Redis, las restricciones de la base de datos, el JSON de cada endpoint o el email que se envía cuando se confirma la transacción.
* **Test de arquitectura:** Spring Modulith comprueba que ningún módulo usa piezas internas de otro.
* **Umbral de cobertura:** JaCoCo hace fallar el build por debajo del 90 % de líneas o del 85 % de ramas, y cada pull request recibe un comentario con la cobertura.
* **Tests del frontend** (Vitest, Testing Library): los componentes se buscan por su rol y su etiqueta, como los encontraría un lector de pantalla; la API se simula, y los temporizadores falsos controlan la pantalla de arranque y el reloj. Se aplica el mismo umbral del 90 % y el 85 %.

## Decisiones técnicas

### API contract-first
El contrato OpenAPI genera las interfaces de los controladores y los DTOs. El código no puede desviarse de la documentación: si cambia el contrato, el build me dice qué tengo que actualizar.

### El contenido como datos
Los proyectos viven en PostgreSQL y se cargan con una migración repetible de Flyway. Cambiar un proyecto es un commit revisado, con su propio historial, y el esquema aplica las mismas reglas que el contrato (formato del slug, id de YouTube, valores permitidos).

### Bilingüe y sin errores
`Accept-Language` elige español o inglés, también con las cabeceras reales de los navegadores, como `es-ES,es;q=0.9`. Una cabecera no soportada o mal formada nunca da error: la API responde en español.

### Privacidad desde el diseño en el formulario de contacto
* Un **campo trampa** descarta a los bots en silencio.
* El **límite de envíos** usa un script Lua atómico en Redis, con un hash de la IP y nunca la IP en claro, y las claves caducan en una hora.
* El **evento** que se publica al guardar un mensaje solo lleva su id, así que los datos personales no se copian a ninguna otra parte.
* Los mensajes **se borran a los 30 días**.
* El email es de **texto plano**, con `Reply-To` apuntando a quien escribe, y el asunto se limpia de saltos de línea para evitar la inyección de cabeceras.

### Email asíncrono y fiable
El mensaje y su evento se guardan en la misma transacción, y el email se envía después del commit. Si el envío falla, el evento se queda en el registro de publicaciones de Spring Modulith y se reintenta al reiniciar. Las llamadas SMTP tienen timeouts, así que un servidor de correo bloqueado aparece como un error y no como un hilo colgado.

### Arranque rápido en una instancia pequeña
El arranque en la instancia gratuita pasó de unos 170 s a 44 s, midiendo después de cada cambio: quité módulos que analizaban el código en cada arranque y activé **Class Data Sharing**, con un arranque de entrenamiento al construir la imagen Docker.

### Health checks que no exageran
La plataforma consulta `/actuator/health/liveness`, así que un problema puntual de Redis o de la base de datos no reinicia toda la API.

### Una pantalla de arranque que disimula el despertar
La API gratuita se duerme, así que el escritorio empieza con una pantalla de arranque al estilo XP que espera a `GET /api/me`. Dura al menos 1,5 s para que no parpadee, deja entrar si la API falla y tiene un botón para saltarla. Con las animaciones reducidas, la barra de carga se queda quieta.

### Un escritorio accesible
Los iconos y los controles son botones de verdad; al abrir una ventana el foco pasa a ella y al cerrarla vuelve a quien la abrió; Escape cierra las ventanas, y los errores se anuncian a los lectores de pantalla. En el móvil, las ventanas ocupan toda la pantalla, con una flecha para volver y zonas táctiles de 44 px.

### Un ranking en el que el tiempo lo mide el servidor
Las partidas del Buscabugs empiezan y terminan en el servidor, que mide el tiempo, y cada partida se puede guardar una sola vez. Cada mote conserva solo su mejor tiempo gracias a un único upsert de PostgreSQL. El límite conocido, que no se puede verificar que la partida se ganó de verdad, está explicado en el [ADR 0001](docs/adr/0001-bugsweeper-ranking.md) (en inglés).

## Cómo trabajo

* `dev` y `main` están protegidas: todo cambio entra por pull request con la CI en verde.
* Un pull request por tema, con [Conventional Commits](https://www.conventionalcommits.org) pequeños.
* Hacer merge en `main` es una release: Render la despliega automáticamente cuando pasa la CI, y un workflow le pone la siguiente versión, calculada a partir de los Conventional Commits, y publica sus notas.
* Dependabot mantiene al día las dependencias, las actions y las imágenes; CodeQL analiza cada pull request.
* Los fallos de seguridad se notifican en privado, como explica [SECURITY.md](SECURITY.md).

## Hoja de ruta

- [x] API de perfil, proyectos y contacto
- [x] Despliegue con entrega continua
- [x] Optimización del arranque
- [x] Escritorio de MaylethOS XP: pantalla de arranque, barra de tareas, ventana de proyectos y cliente de correo
- [x] Terminal, MayChat y Buscabugs con ranking público
- [x] Cambio de idioma español e inglés en el escritorio
- [ ] MayPlayer con los vídeos de los proyectos en español e inglés, con subtítulos y transcripciones
- [ ] Documentación interactiva de la API

## Autora

**Mayleth Carrascal Molina** · Desarrolladora backend Java

[![GitHub](https://img.shields.io/badge/GitHub-may--leth-181717?style=flat-square&logo=github)](https://github.com/may-leth)

---

© Mayleth Carrascal Molina. Todos los derechos reservados. El código es público para que se pueda revisar, pero no tiene licencia para reutilizarlo.
