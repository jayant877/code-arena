# Dockerfile — frontend
# Multi-stage build:
#   Stage 1 (builder): installs deps and builds the React app
#   Stage 2 (runner):  serves the static files with Nginx
# This keeps the final image small — no Node.js in production

FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build    # outputs to /app/dist

# Stage 2 — serve with Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx config: route all paths to index.html (needed for React Router)
RUN echo 'server { \
  listen 80; \
  location / { \
    root /usr/share/nginx/html; \
    try_files $uri $uri/ /index.html; \
  } \
  location /api { \
    proxy_pass http://backend:5000; \
  } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
