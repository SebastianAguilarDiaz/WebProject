# Migración ScholarFind — tareas manuales

Este documento explica **todo lo que debes hacer manualmente** durante la migración de Express + EJS a:

- **Backend:** Node.js + Express + JavaScript (sin TypeScript)
- **Frontend:** React + Vite + TypeScript + React Router
- **Base de datos:** MongoDB sin cambios
- **Autenticación:** sesiones con cookies `HttpOnly` (JWT queda como API legacy documentada)

El código ya fue movido a un monorepo con `backend/` y `frontend/`, pero **los archivos `.env` no se crean ni se commitean**. Tú debes generarlos.

> Estado actual: **Fase 5 completada**. El backend responde solo JSON, las vistas EJS ya tienen su equivalente React, los `.env` están creados, los datos reales llegan al frontend y las pruebas de navegador (login/registro/logout, voto, contribute, perfil y responsive) pasaron correctamente. Continuamos con la **Fase 6: cierre y preparación para despliegue**. Las vistas originales siguen intactas en `backend/views/` y se conservarán hasta que confirmes el despliegue.

---

## 1. Requisitos previos

Necesitas instalado:

| Herramienta | Versión / nota |
|---|---|
| Node.js | **>= 20.6** (el backend usa `loadEnvFile()` de `node:process`) |
| npm | Funciona con la versión incluida en Node |
| Git | Para mantenerte en la rama `ReactImplementation` |
| MongoDB Atlas | Acceso al cluster usado por el proyecto |
| Cuenta de Render | Para crear el Web Service y el Static Site |

En Windows, si `npm` te da el error de `npm.ps1` por la política de ejecución de PowerShell, usa siempre:

```powershell
cmd /c npm <comando>
```

Ejemplo:

```powershell
cmd /c npm --version
```

---

## 2. Archivos de entorno que debes crear

Nunca modifiques ni subas `.env`. Ya están ignorados por `.gitignore`.

### 2.1 Backend

Desde la raíz del repositorio:

```powershell
Copy-Item backend\.env.example backend\.env
```

Abre `backend/.env` y completa los valores.

#### Cómo generar los secretos

Ejecuta esto dos veces para obtener dos cadenas distintas:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- La primera va en `SESSION_SECRET`.
- La segunda va en `JWT_SECRET`.

No uses el mismo valor para ambas.

#### Valores de `backend/.env`

| Variable | Qué poner |
|---|---|
| `PORT` | `3000` en local. En Render se inyecta automáticamente; déjalo así en tu `.env` local. |
| `NODE_ENV` | `development` en local, `production` en Render. |
| `SESSION_SECRET` | Cadena larga aleatoria generada arriba. Cambiarla desloguea a todos los usuarios. |
| `MONGODB_URI` | **Recomendado.** URI completa de MongoDB Atlas. Normalmente empieza con `mongodb+srv://`. |
| `DB_USER` | Usuario de Atlas. Solo se usa si `MONGODB_URI` está vacío. |
| `DB_PASSWORD` | Contraseña de Atlas **codificada para URL**. Solo si no usas `MONGODB_URI`. |
| `DB_NAME` | `WebProject`, salvo que tu base tenga otro nombre. |
| `JWT_SECRET` | Otra cadena aleatoria. Solo la usa la API JWT legacy. |
| `FRONTEND_URL` | En local: `http://localhost:5173`. En Render: la URL exacta del Static Site, sin `/` final. Nunca `*`. |

**Importante sobre `DB_PASSWORD`:** si contiene `@`, `:`, `/`, `#` u otros caracteres especiales, codifícalos (`@` → `%40`, `:` → `%3A`, `/` → `%2F`). Si usas `MONGODB_URI`, pon la contraseña codificada dentro de la URI.

Ejemplo local:

```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=<pega-aquí-el-primer-secreto>
MONGODB_URI=mongodb+srv://usuario:password-codificado@cluster.mongodb.net/WebProject?retryWrites=true&w=majority
DB_USER=usuario
DB_PASSWORD=password-codificado
DB_NAME=WebProject
JWT_SECRET=<pega-aquí-el-segundo-secreto>
FRONTEND_URL=http://localhost:5173
```

### 2.2 Frontend

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Contenido recomendado en local:

```env
VITE_API_URL=
```

Déjalo vacío en desarrollo. Vite redirige `/api` a `http://localhost:3000` automáticamente.

En Render pondrás:

```env
VITE_API_URL=https://<tu-backend>.onrender.com
```

Sin `/` final. **Nunca** pongas `SESSION_SECRET`, `JWT_SECRET`, `MONGODB_URI`, `DB_USER` ni `DB_PASSWORD` en una variable `VITE_*`: esas variables quedan expuestas en el bundle del navegador.

---

## 3. Instalación de dependencias

Desde la raíz del repositorio:

```powershell
cmd /c npm --prefix backend install
cmd /c npm --prefix frontend install
```

También puedes instalar todo con los scripts de conveniencia:

```powershell
cmd /c npm --prefix backend install
cmd /c npm --prefix frontend install
```

> La raíz tiene un `package.json` con scripts (`dev:api`, `dev:web`, `build`, `typecheck`), pero **no instala dependencias por sí sola**; cada carpeta tiene su propio `package.json`.

---

## 4. Ejecución local

Abre dos terminales en la raíz del proyecto.

### Terminal 1 — Backend

```powershell
cmd /c npm --prefix backend run dev
```

Debe mostrar algo como:

```txt
Listening to port 3000
```

### Terminal 2 — Frontend

```powershell
cmd /c npm --prefix frontend run dev
```

Vite debe mostrar:

```txt
Local: http://localhost:5173/
```

### Verificación del healthcheck

En una tercera terminal:

```powershell
curl.exe http://localhost:3000/api/health
curl.exe http://localhost:5173/api/health
```

Ambos deben devolver:

```json
{"status":"ok"}
```

La segunda URL comprueba que el proxy de Vite funciona.

### Verificación de compilación

El backend ya no compila TypeScript; se ejecuta directamente con Node.

```powershell
cmd /c npm --prefix frontend run build
```

Si quieres ejecutar el backend sin `nodemon`:

```powershell
cmd /c npm --prefix backend start
```

---

## 5. Checklist manual de las fases 2, 3 y 4

Marca cada punto:

- [x] Estás en la rama `ReactImplementation`.
- [x] `backend/.env` existe y no aparece en `git status`.
- [x] `frontend/.env` existe y no aparece en `git status`.
- [x] `SESSION_SECRET` y `JWT_SECRET` son cadenas distintas y aleatorias.
- [x] `MONGODB_URI` apunta a la base correcta y funciona.
- [x] `FRONTEND_URL=http://localhost:5173` en local.
- [x] `VITE_API_URL=` vacío en local.
- [x] `npm install` terminó sin errores en `backend/` y `frontend/`.
- [x] `GET http://localhost:3000/api/health` devuelve `{"status":"ok"}`.
- [x] `GET http://localhost:5173/api/health` devuelve lo mismo vía proxy.
- [x] La app React carga en `http://localhost:5173`.
- [x] Al navegar entre `/`, `/about`, `/explore` y `/login`, React Router responde sin recargar la página.
- [x] Al recargar directamente `/about`, Vite sigue mostrando la app (SPA fallback).
- [x] `npm run build` funciona en `frontend/`.
- [x] `GET /api/home`, `/api/explore`, `/api/verify`, `/api/auth/me` y `/api/myProfile` devuelven JSON.
- [x] Una ruta inexistente devuelve `{"error":"Not found"}` con status `404`.
- [x] Sin sesión, `/api/myProfile` y `PATCH /api/users/me/name` devuelven `401`.

### Verificación rápida de endpoints de la Fase 3

Con el backend corriendo:

```powershell
curl.exe http://localhost:3000/api/health
curl.exe http://localhost:3000/api/home
curl.exe "http://localhost:3000/api/explore?q=scholar&area=Computer%20Science"
curl.exe http://localhost:3000/api/verify
curl.exe http://localhost:3000/api/auth/me
curl.exe http://localhost:3000/api/myProfile
curl.exe http://localhost:3000/api/ruta-que-no-existe
```

Para probar registro/login con cookies:

```powershell
curl.exe -c cookies.txt -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"123456\",\"confirmPassword\":\"123456\"}"
curl.exe -b cookies.txt http://localhost:3000/api/auth/me
curl.exe -b cookies.txt -X PATCH http://localhost:3000/api/users/me/name -H "Content-Type: application/json" -d "{\"name\":\"New Name\"}"
curl.exe -b cookies.txt -X POST http://localhost:3000/api/auth/logout
```

Borra `cookies.txt` cuando termines.

### Verificación rápida de la Fase 4 en el navegador

Con backend y frontend corriendo, revisa una a una estas rutas:

| Ruta | Vista EJS de origen | Comprobación |
|---|---|---|
| `/` | `index.ejs` | Título “FIND YOUR EDUCATIONAL OPPORTUNITY” y tarjetas destacadas |
| `/about` | `about.ejs` | Equipo, ODS y “HOW WE WORK” |
| `/explore` | `explore.ejs` | Filtros y tarjetas; la búsqueda funciona desde la barra del navbar y del formulario |
| `/contribute` | `contribute.ejs` | Sin sesión redirige a `/login?redirect=%2Fcontribute`; con sesión muestra el formulario |
| `/verify` | `verify.ejs` | Cola, botones de voto, estadísticas y leaderboard |
| `/opportunity/:id` | `opportunity.ejs` | Detalle, trust score y votos |
| `/myProfile` | `myProfile.ejs` | Sin sesión redirige a login; con sesión permite cambiar el nombre y cerrar sesión |
| `/login` | `login.ejs` | Si ya hay sesión, redirige al perfil |
| `/register` | `register.ejs` | Crea cuenta y abre sesión |
| `/login-jwt` | — | No existe pantalla React; muestra el 404. Es API legacy documentada |
| `/ruta-inexistente` | `404.ejs` | Muestra el 404 de React Router |

Comprueba también:

- [x] Al iniciar sesión en `/contribute`, vuelves a `/contribute` después del login.
- [x] Un voto en `/verify` actualiza la barra de confianza y desaparece de la cola si se elimina.
- [x] El formulario de Contribute crea la oportunidad y abre su detalle.
- [x] Cambiar el nombre en `/myProfile` persiste al recargar.
- [x] Recargar directamente `/opportunity/:id`, `/myProfile` o `/about` no da 404.
- [x] Los estilos cambian correctamente entre páginas (no se mezcla el `.title-container` de Explore con el de Home).

### Cómo se cargan los estilos

`frontend/index.html` solo carga Bootstrap, los iconos y `navigationBar.css`. Cada página React añade su propio CSS original desde `frontend/public/css/` al montarse y lo quita al desmontarse. Esto evita que reglas globales con el mismo nombre (`h1`, `.title-container`, `.contact-info`) se sobrescriban entre páginas. No hace falta crear CSS nuevo ni cambiar los archivos existentes.

---

## 6. Despliegue en Render

### 6.1 Web Service del backend

Crea un **Web Service** apuntando al repositorio:

| Campo | Valor |
|---|---|
| Name | `scholarfind-backend` (o el que prefieras) |
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Node version | 20.6 o superior |
| Instance Type | Free (o la que prefieras) |

Variables de entorno en Render:

| Variable | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Render lo inyecta; no lo pongas a mano |
| `SESSION_SECRET` | La cadena aleatoria generada para producción |
| `MONGODB_URI` | URI completa de Atlas |
| `JWT_SECRET` | La otra cadena aleatoria |
| `FRONTEND_URL` | URL exacta del Static Site del frontend |
| `DB_NAME` | `WebProject` (opcional si ya va en `MONGODB_URI`) |

Si usas `MONGODB_URI`, **no necesitas** `DB_USER` ni `DB_PASSWORD`.

Antes de desplegar, verifica en MongoDB Atlas que Render pueda conectarse:

- Network Access debe permitir las IPs de salida de Render, o
- usar temporalmente “Allow Access from Anywhere” (`0.0.0.0/0`) si aceptas ese riesgo.

### 6.2 Static Site del frontend

Crea un **Static Site**:

| Campo | Valor |
|---|---|
| Name | `scholarfind-frontend` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Variable de entorno:

| Variable | Valor |
|---|---|
| `VITE_API_URL` | `https://<tu-backend>.onrender.com` |

Sin `/` final.

### 6.3 Rewrites para React Router

En el Static Site de Render, añade la regla:

```txt
Source:  /*
Destination: /index.html
Status: 200
```

También se incluyó el archivo `frontend/public/_redirects` con:

```txt
/*    /index.html   200
```

Así, recargar `/myProfile` o `/opportunity/:id` no dará 404.

### 6.4 Orden recomendado de despliegue

1. Despliega el **backend**.
2. Copia su URL (`https://...onrender.com`).
3. Crea el **frontend** y pon esa URL en `VITE_API_URL`.
4. Copia la URL del frontend.
5. Actualiza `FRONTEND_URL` en el backend con esa URL.
6. Redeploy del backend.
7. Prueba login/registro desde el frontend desplegado.

---

## 7. CORS y cookies en producción

El backend y el frontend estarán en dominios distintos. La Fase 3 implementó:

```js
app.set("trust proxy", 1);

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

cookie: {
  httpOnly: true,
  secure: true,          // porque NODE_ENV=production
  sameSite: "none",      // requerido entre dominios distintos
  maxAge: 1000 * 60 * 60 * 24
}
```

Tú debes verificar en el navegador:

1. Inicia sesión desde el frontend desplegado.
2. Abre DevTools → Application → Cookies.
3. La cookie de sesión debe tener:
   - `HttpOnly`: sí
   - `Secure`: sí
   - `SameSite`: `None`
4. No debe haber errores CORS en la consola.
5. Recarga `/myProfile`: la sesión debe permanecer.

En local, `secure` es `false` y `sameSite` es `lax` porque frontend y backend comparten origen vía proxy.

---

## 8. JWT legacy

Se conserva, pero **no se usa desde React**:

```txt
POST /api/auth-jwt/register
POST /api/auth-jwt/login
GET  /api/auth-jwt/me
```

- Sigue usando `JWT_SECRET`.
- El token se enviaba en `Authorization: Bearer`.
- Los archivos `public/js/login-jwt.js`, `token-store.js` y `auth-jwt-fetch.js` se mantienen en `backend/public/js`.
- **No se migró `login-jwt.ejs` a React** para no introducir JWT en el frontend.
- Referencia rota conocida: `login-jwt.ejs` pide `/css/login.css`, pero ese archivo no existe. No lo inventes; se documenta como legacy.

Prueba manual opcional:

```powershell
curl.exe -X POST http://localhost:3000/api/auth-jwt/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test\",\"email\":\"test@example.com\",\"password\":\"123456\"}"
```

Si el email ya existe, la API devolverá `400` con `error`. Eso es esperado.

---

## 9. Base de datos

No hagas nada destructivo:

- No borres colecciones.
- No corras scripts de limpieza.
- No cambies nombres de campos.
- No modifiques esquemas ni índices.
- No edites datos directamente en Atlas salvo que sea estrictamente necesario para tu prueba.

Los servicios actuales ya toleran documentos antiguos (por ejemplo, oportunidades sin `createdBy` o usuarios sin `votesCast`).

---

## 10. Pruebas

No se agregó ningún framework de pruebas. `npm test` sigue siendo un placeholder.

La verificación manual de la Fase 5 ya se completó con los resultados esperados:

- registro, login y logout;
- rutas protegidas;
- voto válido/inválido y regla de 100 votos;
- contribute;
- cambio de nombre del perfil;
- búsqueda y filtros de Explore;
- recarga directa de rutas de React Router;
- responsive;
- cookies en local y en Render.

No elimines este placeholder hasta que decidamos lo contrario.

---

## 11. Archivos originales

No borres todavía:

```txt
backend/views/*.ejs
backend/public/js/*.js
backend/public/css/*.css
backend/public/images/*
```

Aunque React ya tenga copias de CSS/imágenes en `frontend/public/` y la Fase 5 verificó que cada vista fue migrada, los originales se conservan hasta que confirmes que el despliegue funciona.

Tampoco subas la carpeta generada:

```txt
frontend/dist/
```

Se crea con `npm run build` y se regenera automáticamente. Como no modificamos `.gitignore`, asegúrate de no incluirla en el commit. El backend no genera `dist` porque ya no usa TypeScript.

---

## 12. Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `npm.ps1 cannot be loaded` | Política de ejecución de PowerShell | Usa `cmd /c npm ...` |
| `Listening to port 3000` no aparece | Falta `.env` o puerto ocupado | Revisa `backend/.env` y cierra el proceso que usa 3000 |
| Error de conexión a Mongo | URI malformada o password sin codificar | Codifica caracteres especiales y revisa Network Access en Atlas |
| La cookie no se guarda en Render | `FRONTEND_URL` incorrecto o `NODE_ENV` no es `production` | Corrige variables y redeploy del backend |
| Error CORS en consola | Origen no autorizado | `FRONTEND_URL` debe ser exactamente el dominio del frontend |
| `/api/health` funciona en 3000 pero no en 5173 | Proxy de Vite caído | Reinicia `npm --prefix frontend run dev` |
| El frontend carga pero no muestra oportunidades | `MONGODB_URI` sin nombre de base de datos; Mongoose usa `test` | Añade `/WebProject` antes del `?` en `MONGODB_URI`, o deja que el backend lo añada automáticamente desde `DB_NAME` |
| Al reiniciar el backend te desloguea | `MemoryStore` | Comportamiento actual aceptado; no es un bug de la migración |

---

## 13. Siguiente fase

La **Fase 5: verificación manual integral** quedó completada. La **Fase 6: cierre y preparación para despliegue** incluye:

- [x] Verificación final de compilación: `npm --prefix frontend run build` y `node --check` en los 19 archivos JS del backend, sin errores.
- [ ] Confirmar si hacemos commit/push de los cambios pendientes (ahora mismo están en `stage`, sin commit).
- [ ] Desplegar el backend y el frontend en Render siguiendo la sección 6.
- [ ] Configurar `FRONTEND_URL` y `VITE_API_URL` con las URLs reales de Render.
- [ ] Verificar CORS y cookies en producción (sección 7).
- [ ] Solo después del despliegue exitoso, decidir si se borran los originales EJS/CSS/JS de `backend/`.

No hagas push ni despliegues sin confirmación explícita.
