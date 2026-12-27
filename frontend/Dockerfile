FROM nginx:1.27-alpine
# Where the backend is. These defaults suit docker compose; override them elsewhere.
ENV BACKEND_HOST=backend BACKEND_PORT=5000 NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY . /usr/share/nginx/html
EXPOSE 80
