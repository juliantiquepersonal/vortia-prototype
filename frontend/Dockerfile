# Dependencias, compartidas por desarrollo y compilación
FROM node:22-alpine AS deps
WORKDIR /web
COPY package.json package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY . .

# Desarrollo: Vite con hot reload
FROM deps AS dev
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Versión final: solo Nginx y los archivos compilados
FROM deps AS build
RUN npm run build

FROM nginx:alpine-slim
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /web/dist /usr/share/nginx/html
