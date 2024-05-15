FROM node:lts-alpine
ENV NODE_ENV=development
WORKDIR /jasere-service/src/app
COPY ["package.json", "package-lock.json*", "npm-shrinkwrap.json*", "./"]
RUN npm install -g @nestjs/cli && npm install
COPY . .
COPY [".env", "./"]
RUN npm run build
EXPOSE 8080
CMD ["npm","run", "start:dev"]