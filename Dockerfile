FROM node:22 AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM caddy:2-alpine

COPY --from=build /app/dist/pharmserv-ui/browser /usr/share/caddy