#!/bin/sh
set -e

npx prisma db push
npm run seed
mkdir -p dist/src/generated
cp -R src/generated/prisma dist/src/generated/prisma
node dist/src/main.js
