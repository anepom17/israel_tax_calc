FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Переменные Vite читаются при сборке. В Coolify они должны быть build-time.
ARG VITE_UMAMI_WEBSITE_ID=""
ARG VITE_UMAMI_SCRIPT_URL=""
ARG VITE_DONATE_MODE=""
ARG VITE_DONATE_URL=""
ARG VITE_FEEDBACK_WEBHOOK_URL=""
ARG VITE_CONTACT_EMAIL=""
ENV VITE_UMAMI_WEBSITE_ID=$VITE_UMAMI_WEBSITE_ID \
    VITE_UMAMI_SCRIPT_URL=$VITE_UMAMI_SCRIPT_URL \
    VITE_DONATE_MODE=$VITE_DONATE_MODE \
    VITE_DONATE_URL=$VITE_DONATE_URL \
    VITE_FEEDBACK_WEBHOOK_URL=$VITE_FEEDBACK_WEBHOOK_URL \
    VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL

RUN npm run build

FROM nginx:alpine

RUN rm /etc/nginx/conf.d/default.conf

RUN printf 'server {\n\
    listen 80;\n\
    server_name _;\n\
\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
\n\
    location / {\n\
        try_files $uri $uri/ =404;\n\
    }\n\
}\n' > /etc/nginx/conf.d/app.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

