# ─────────────────────────────────────────────────────────────
# Dockerfile — backend
#
# A Dockerfile defines how to build a Docker image.
# An image = a snapshot of an OS + your app + dependencies.
# A container = a running instance of an image.
#
# Why Docker?
#   - "Works on my machine" problem is eliminated
#   - Each service runs in isolation — backend can't interfere with frontend
#   - Deployable to AWS EC2, ECS, or any cloud with zero config changes
# ─────────────────────────────────────────────────────────────

# Start from the official Node.js 20 image (Alpine = minimal Linux ~5MB)
FROM node:20-alpine

# Install Python and g++ so the judge can run all three languages
# python3, gcc, g++ — the runtime executors for user-submitted code
RUN apk add --no-cache python3 g++ make

# Set working directory inside the container
WORKDIR /app

# Copy package files FIRST — Docker caches this layer
# If only source code changed (not dependencies), npm install is skipped
COPY package*.json ./
RUN npm install --production

# Copy the rest of the source code
COPY . .

# Tell Docker this container listens on port 5000
EXPOSE 5000

# Default command to run when container starts
CMD ["node", "server.js"]
