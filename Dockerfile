# Build the static app
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# "/api" works behind the nginx proxy below; pass a full URL to call an API elsewhere
ARG VITE_BASE_URL=/api
ENV VITE_BASE_URL=$VITE_BASE_URL
RUN npm run build

# Serve it with nginx, forwarding /api to the backend
FROM nginx:1.27-alpine
ENV API_UPSTREAM=http://api:5000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
