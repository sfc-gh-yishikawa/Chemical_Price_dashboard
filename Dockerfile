FROM node:20-alpine

WORKDIR /app

COPY .next/standalone ./
COPY .next/static ./.next/static
COPY public ./public

ENV PORT=8080
ENV HOSTNAME="0.0.0.0"
ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "server.js"]
