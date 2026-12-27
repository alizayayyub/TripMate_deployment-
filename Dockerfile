# Single image for Railway: the backend also serves the website.
# (docker compose still uses backend/Dockerfile and frontend/Dockerfile.)
FROM node:20-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/src ./src
COPY frontend ./public
RUN rm public/Dockerfile public/nginx.conf
ENV FRONTEND_DIR=/app/public
EXPOSE 5000
CMD ["npm", "start"]
