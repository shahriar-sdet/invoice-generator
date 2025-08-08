# Stage 1: Build environment
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Prevent puppeteer from downloading Chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

# Install dependencies
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Stage 2: Production environment
FROM node:20-alpine AS production

WORKDIR /usr/src/app

# Install system dependencies for Puppeteer, wget for healthcheck and dumb-init
# hadolint-ignore=DL3018
RUN apk add --no-cache \
    dumb-init \
    wget \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Create a non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy application files from the builder stage
COPY --from=builder /usr/src/app .

# Set environment variable for Puppeteer to use system-installed Chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Change ownership of the files to the non-root user
RUN chown -R appuser:appgroup /usr/src/app

# Switch to the non-root user
USER appuser

# Expose the port the app runs on
EXPOSE 30005

# Healthcheck to make sure the container is running
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
  CMD [ "wget", "-q", "--spider", "http://localhost:30005/" ]

# Use dumb-init to handle signals properly
CMD ["dumb-init", "npm", "start"] 