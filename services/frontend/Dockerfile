FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps --production=false
COPY . .
RUN npm run build
ENV NODE_ENV=production
ENV PORT=8080
ENV HOSTNAME=0.0.0.0
ENV NEXT_PUBLIC_CREATIVE_SERVICE_URL=https://creative-service-70661313011.us-central1.run.app
ENV NEXT_PUBLIC_AI_ROUTER_URL=https://ai-router-service-70661313011.us-central1.run.app
ENV NEXT_PUBLIC_API_SECRET=iusim-mkt-hub-2026
EXPOSE 8080
CMD ["npm", "run", "start"]
