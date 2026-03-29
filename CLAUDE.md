# mcp-assistant-server

Servidor MCP HTTP. Expone herramientas (tools) a clientes AI como Claude Desktop y
OpenCode. Soporta los transportes StreamableHTTP (`/mcp`) y SSE (`/sse`) simultáneamente.
Autentica a los clientes vía OAuth 2.1 + PKCE delegando al `mcp-assistant-api`.

---

## Stack

- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Hono + @hono/node-server
- **Build:** tsup (ESM output)
- **MCP SDK:** @modelcontextprotocol/sdk
- **JWT:** jose (HS256, validación local)
- **Validación:** Zod
- **Package manager:** yarn

---

## Estructura de carpetas

```
src/
├── api/
│   └── backendClient.ts      # HTTP client hacia mcp-assistant-api (/internal/*)
├── config/
│   ├── env.ts                # Zod schema de variables de entorno
│   └── schema.ts             # DTOs de provider config (tipado de lo que devuelve la API)
├── middleware/
│   ├── auth.ts               # Valida JWT Bearer (jose.jwtVerify) en /mcp y /sse
│   └── logger.ts             # Request logging
├── providers/
│   ├── types.ts              # IMailProvider, ICalendarProvider, IVaultProvider y tipos normalizados
│   ├── errors.ts             # AuthRequiredError, ProviderNotFoundError, ProviderError
│   ├── gmail/
│   │   ├── auth.ts           # GmailAuthClient — gestión de tokens OAuth vía API
│   │   ├── mailProvider.ts
│   │   └── calendarProvider.ts
│   ├── imap/
│   │   ├── auth.ts
│   │   └── mailProvider.ts   # imapflow (lectura) + nodemailer (envío SMTP)
│   ├── outlook/
│   │   ├── auth.ts           # OutlookAuthClient — MSAL token management
│   │   ├── mailProvider.ts
│   │   └── calendarProvider.ts
│   └── vault/
│       ├── types.ts          # IVaultProvider interface
│       ├── s3/
│       │   └── s3VaultProvider.ts
│       └── obsidianSync/
│           └── obsidianSyncVaultProvider.ts
├── registry/
│   └── providerRegistry.ts   # Construye instancias de providers; TTL refresh 60s
├── routes/
│   └── health.ts             # GET /health
├── server/
│   └── mcpServer.ts          # McpServer factory — registra todos los tool groups
├── tools/
│   ├── shared.ts             # resolveAccount(), withErrorHandling()
│   ├── mail.ts               # list_emails, get_email, send_email, reply, forward, etc.
│   ├── calendar.ts           # list_events, get_event, create_event, etc.
│   └── vault.ts              # vault_list_notes, vault_read_note, vault_write_note, etc.
├── transport/
│   ├── streamable.ts         # StreamableHTTPServerTransport → POST/DELETE /mcp
│   └── sse.ts                # SSEServerTransport → GET+POST /sse
├── app.ts                    # Hono app factory — /.well-known, /health, /mcp, /sse
└── index.ts                  # Entry point
```

---

## Comandos de desarrollo

```bash
yarn install              # instalar dependencias
yarn dev                  # servidor con hot-reload (tsx watch)
yarn build                # compilar con tsup → dist/
yarn start                # ejecutar dist/index.js (producción)
yarn typecheck            # tsc --noEmit
yarn lint                 # eslint src/ (cuando esté configurado)
yarn test                 # vitest (cuando esté configurado)
```

---

## Workflow de desarrollo

1. Implementar el cambio
2. `yarn typecheck` — sin errores
3. `yarn lint` — sin warnings ni errores
4. `yarn test` — todos los tests pasan
5. Verificar manualmente con un cliente MCP (Claude Desktop o `mcptools`) que el tool funciona end-to-end
6. Actualizar `CLAUDE.md` si cambia la estructura de carpetas o se agregan providers/tools nuevos

---

## Principios para implementar MCP tools

### Cada tool debe:
- Tener un nombre `snake_case` descriptivo y único (`list_emails`, no `emails`)
- Declarar todos sus parámetros con `z.string().describe(...)` explicando qué se espera
- El parámetro `account` siempre es requerido y describe los aliases disponibles
- Estar envuelto en `withErrorHandling()` de `tools/shared.ts`
- Devolver `{ content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }`

### `withErrorHandling()` maneja:
- `AuthRequiredError` → mensaje indicando ir al panel web a autenticar el provider
- `ProviderNotFoundError` → mensaje listando los aliases disponibles
- Cualquier otro error → mensaje de error genérico (sin stacktrace al cliente)

### El `McpServer` se crea UNA sola vez por proceso
No crear instancias por request. El `McpServer` es stateless desde la perspectiva de
los tools; el estado de sesión es manejado por el transporte del SDK.

---

## Convenciones de código

### SOLID aplicado a este proyecto

- **Single Responsibility:** cada provider implementa exactamente una interfaz (`IMailProvider` O `ICalendarProvider`). El `providerRegistry` solo construye instancias; no ejecuta lógica de negocio.
- **Open/Closed:** agregar un nuevo provider (ej. Zoho Mail) solo requiere crear una nueva carpeta en `providers/` e implementar la interfaz — sin tocar código existente.
- **Liskov Substitution:** `GmailMailProvider` y `OutlookMailProvider` son intercambiables donde se espera `IMailProvider`. Los tools no saben qué provider están usando.
- **Interface Segregation:** `IMailProvider` e `ICalendarProvider` son interfaces separadas. IMAP implementa solo `IMailProvider`; Gmail implementa ambas.
- **Dependency Inversion:** los tools dependen de `IMailProvider`/`ICalendarProvider`/`IVaultProvider`, nunca de clases concretas.

### Código limpio

- Los providers no tienen lógica de UI ni formateo para el usuario final; eso es responsabilidad de los tools
- Los métodos de provider devuelven tipos normalizados (`NormalizedEmail`, `NormalizedEvent`, etc.) — nunca los tipos raw de las APIs externas
- Si un provider method falla por tokens expirados, lanzar `AuthRequiredError`, no silenciar el error
- Una conexión `imapflow` por llamada (connect → operación → close) para evitar estado persistente

### `ProviderRegistry` y TTL refresh

El registry cachea las instancias de providers y refresca configs desde la API cada 60
segundos (lazy, en la primera llamada tras expirar el TTL). Esto permite agregar providers
desde el panel web sin reiniciar el servidor.

No modificar esta lógica sin considerar condiciones de carrera en entornos de alta concurrencia.

---

## OAuth 2.1 Discovery

El endpoint `GET /.well-known/oauth-authorization-server` es requerido por la spec MCP
y debe retornar los metadatos del AS (que vive en `mcp-assistant-api`).

Este endpoint NO requiere autenticación. Es público por diseño.

---

## Variables de entorno

Documentadas en `.env.example`. Validadas al arranque con Zod.

`JWT_SECRET` debe ser idéntico al de `mcp-assistant-api`. Son el mismo secreto compartido
usado para firmar (API) y verificar (server) los tokens JWT.

---

## Versionamiento

Cada repo usa **semver independiente** (`MAJOR.MINOR.PATCH`).

### Tags de release
```
v1.0.0  →  primera versión estable
v1.1.0  →  nueva funcionalidad backwards-compatible (ej. nuevo provider)
v1.1.1  →  bugfix
v2.0.0  →  breaking change (ej. cambio en la interfaz de un tool)
```

### Formato de commits
```
<type>: <short description in English>

[optional body for larger changes]
```

Tipos: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`
Breaking changes: `feat!: ...` (→ MAJOR bump)

Ejemplos:
```
feat: add S3 vault provider with list/read/write support
fix: refresh Gmail token before it expires instead of after
feat: add vault_search_notes tool
feat!: rename account parameter to alias across all tools
```
