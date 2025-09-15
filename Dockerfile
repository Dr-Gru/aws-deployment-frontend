# Frontend Development Dockerfile
# Frontend Development Dockerfile
FROM node:22-alpine

WORKDIR /app

# Install build deps (needed for some frontend libs like esbuild/vite)
RUN apk add --no-cache libc6-compat python3 make g++

# Copy dependency files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy app source
COPY . .

EXPOSE 8080

CMD ["npm", "run", "dev"]
