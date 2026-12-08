# Pedidos360 · Frontend

Interfaz Angular de Pedidos360. Este proyecto se ejecuta en el computador del usuario; solo las llamadas de datos viajan al backend de AWS mediante API Gateway.

```text
Navegador → http://localhost:4200
Angular → https://z6iwciihq8.execute-api.us-east-1.amazonaws.com/api/... → backend en EC2
```

## Estructura

```text
src/app/
├── app.module.ts            # MSAL (login, guard e interceptor) y declaración de componentes
├── api.service.ts           # Llamadas HTTP al API Gateway (el interceptor agrega el Bearer)
├── home.component.ts        # Inicio: botón "Ingresar con Microsoft" (loginRedirect)
├── redirect.component.ts    # Recibe la respuesta de Entra ID en /redirect
├── workspace.component.*    # Vista protegida por MsalGuard: pestañas y avisos
├── shared/
│   ├── notification.service.ts   # Mensajes y traducción de errores HTTP (401, 403, 4xx)
│   └── current-user.service.ts   # Usuario de la sesión MSAL
└── tabs/                    # Un componente por pestaña; cada uno carga sus datos
    ├── orders/              # Crear pedidos y cambiar su estado
    ├── catalog/             # Crear, editar y eliminar productos
    ├── audit/               # Eventos consumidos desde Kafka y RabbitMQ (pedidos y catálogo)
    ├── reports/             # KPIs de report-service
    └── kafka/               # Tópicos (requiere rol Admin)
```

## Ejecutar localmente

Necesitas Node.js y npm. Desde esta carpeta:

```bash
npm ci
npm start
```

Abre `http://localhost:4200`. No uses la IPv4 de tu PC ni la del EC2 con el puerto 4200. `localhost` habilita las funciones criptográficas Web Crypto que MSAL Browser necesita para el flujo de autenticación.

## Microsoft Entra ID

En **App registrations → Pedidos360-SPA → Authentication → Single-page application**, registra esta Redirect URI:

```text
http://localhost:4200/redirect
```

La aplicación usa Client ID `d0b2e05c-58b9-4d02-aade-281d22bb3074`, Tenant ID `1a1fed8a-8960-4a10-95a1-f9d77a98832a` y el scope `api://d0b2e05c-58b9-4d02-aade-281d22bb3074/access_as_user`.

## API en AWS

`public/assets/config.js` configura el Invoke URL actual como base de las peticiones protegidas. Si recreas la HTTP API, cambia `apiBaseUrl` por el nuevo Invoke URL. Angular agrega `/api/...` y MSAL adjunta el access token; no se abre el Invoke URL como página del frontend.

API Gateway debe permitir CORS desde `http://localhost:4200`, validar el JWT de Entra y enviar `ANY /api/{proxy+}` a la integración HTTP de EC2 por el puerto 80. La guía del repositorio backend explica la configuración completa.

## Despliegue en EC2 con Docker Compose

El frontend se publica en su propia EC2 con `docker compose`. El `Dockerfile` tiene dos etapas: Node 22 compila Angular y la imagen final es [Caddy](https://caddyserver.com), que sirve los archivos estáticos y obtiene y renueva solo el certificado HTTPS de Let's Encrypt (Entra ID exige `https://` en las Redirect URI que no son `localhost`).

```bash
cp .env.example .env          # DOMINIO=pedidos360-app.duckdns.org
docker compose up -d --build  # compila, levanta Caddy y pide el certificado
```

- El Security Group debe abrir los puertos 80 (validación de Let's Encrypt y redirección) y 443.
- Los certificados quedan en el volumen `caddy_data`, así que sobreviven a un `--build`.
- Para actualizar: `git pull && docker compose up -d --build`.
- Sin `DOMINIO` en `.env`, Caddy sirve por `http://localhost` (útil para probar la imagen en local).
- La Redirect URI `https://<dominio>/redirect` debe estar registrada en Entra ID, y el origen `https://<dominio>` permitido en el CORS del API Gateway y en `FRONTEND_ORIGINS` del backend.

## Repositorio GitHub independiente

Esta carpeta es el repositorio del frontend y se publica aparte del backend. Crea un repositorio GitHub vacío llamado `Pedidos360-Frontend` y luego:

```bash
git remote add origin https://github.com/<usuario>/Pedidos360-Frontend.git
git push -u origin main
```
"# Pedidos360-FrontEnd" 
"# Pedidos360-FrontEnd" 
