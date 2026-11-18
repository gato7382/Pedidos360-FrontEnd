# Pedidos360 · Frontend

Interfaz Angular de Pedidos360. Este proyecto se ejecuta en el computador del usuario; solo las llamadas de datos viajan al backend de AWS mediante API Gateway.

```text
Navegador → http://localhost:4200
Angular → https://z6iwciihq8.execute-api.us-east-1.amazonaws.com/api/... → backend en EC2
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

## Repositorio GitHub independiente

Esta carpeta es el repositorio del frontend y se publica aparte del backend. Crea un repositorio GitHub vacío llamado `Pedidos360-Frontend` y luego:

```bash
git remote add origin https://github.com/<usuario>/Pedidos360-Frontend.git
git push -u origin main
```
"# Pedidos360-FrontEnd" 
"# Pedidos360-FrontEnd" 
