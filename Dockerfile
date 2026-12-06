FROM node:22-alpine AS builder
WORKDIR /usr/src/app
COPY package.json package-lock.json ./

RUN apk add --update --no-cache --virtual .build-deps \
      # better-sqlite3
      build-base \
      python3 \
 && npm ci \
 && npm cache clean --force \
 && apk del .build-deps

COPY . ./

RUN npm run build \
 && npm run bundle

FROM node:22-alpine
WORKDIR /usr/src/app
COPY --from=builder /usr/src/app/dist /usr/src/app/dist
COPY package.json package-lock.json ./

RUN apk add --update --no-cache --virtual .build-deps \
      # better-sqlite3
      build-base \
      python3 \
 && npm ci --omit=dev \
 && npm cache clean --force \
 && apk del .build-deps \
 && mkdir /data \
 && ln -s /data data

COPY . ./

ENV GEYSER_HOST=0.0.0.0
ENV GEYSER_PORT=8080
EXPOSE 8080
ENTRYPOINT ["npm", "run"]
CMD ["start"]
