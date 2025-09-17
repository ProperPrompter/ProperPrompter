
# Proper Portfolio - Next.js + Prisma + SQLite + Cloudinary

A clean rebuild with:
- Next.js App Router
- Prisma + SQLite (switch to Postgres/Neon easily)
- Auth with signed cookies
- Cloudinary uploads for images, gifs, and videos
- CRUD APIs for videos, characters, reactions, sponsored
- X (Twitter) embed support on Sponsored

## Quick start
```bash
npm install
cp .env.example .env.local
# Fill Cloudinary vars and JWT secret. Optionally set admin credentials.

npm run prisma:generate
npm run prisma:migrate -- --name init
npm run db:seed
npm run dev
# http://localhost:3000
# Login at /login with the admin creds from env
```

## Env
- DATABASE_URL
- JWT_SECRET
- ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_EMAIL
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
- CLOUDINARY_FOLDER (optional, default: proper-portfolio)

## Media
The /api/upload route uploads to Cloudinary (resource_type:auto) so images, gifs, and videos are supported. The public URL returned is stored in your DB items.

## Embeds
Add a tweet URL to a sponsored record and it renders with the official X widgets.js.
