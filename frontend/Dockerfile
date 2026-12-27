FROM nginx:1.27-alpine
# Compose uses this default. Elsewhere, set BACKEND_URL to the API's address.
ENV BACKEND_URL=http://backend:5000
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY templates /etc/nginx/templates
COPY . /usr/share/nginx/html
EXPOSE 80
