# Etapa 1: compila Angular con Node 22 (la imagen final no lleva Node ni node_modules)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production

# Etapa 2: Caddy sirve los archivos estáticos y obtiene el certificado HTTPS solo (Let's Encrypt)
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/pedidos360/browser /srv
