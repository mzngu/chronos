FROM node:24.9-alpine 
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY package*.json ./
RUN npm ci --omit=dev
COPY . . 
USER appuser
EXPOSE 3000
CMD ["node", "server.js"]
