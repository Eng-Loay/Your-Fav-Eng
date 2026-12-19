# Your Fav Engineer

A learning platform for teaching programming and AI, with separate experiences for students, parents, teachers, instructors and admins.

**Live:** https://loayessam.vercel.app/

## Features

- **Courses:** chapters, video and text lessons, notes, progress tracking and reviews
- **Assessment:** quizzes, exams, a question bank and graded assignments
- **Live games:** real-time quiz sessions with several question types
- **AI tutor:** lesson-aware chat and quiz generation using Gemini, with a daily usage limit
- **Commerce:** cart, bundles, coupons, Stripe payments, marketplace and memberships
- **Certificates:** generated PDFs with a public verification page
- **Communication:** messaging, notifications and a community feed
- **Administration:** users, roles and permissions, billing and reports

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Radix UI |
| Backend | Node.js, Express, TypeScript, Zod |
| Data | PostgreSQL, Prisma, Redis (Upstash) |
| Services | Stripe, Gemini, Vercel Blob |

## Getting started

Requires Node.js and a PostgreSQL database.

```bash
git clone https://github.com/Eng-Loay/Your-Fav-Eng.git
cd Your-Fav-Eng
npm install --legacy-peer-deps
cd backend && npm install && cd ..
```

Copy the variables from `.env.example` into your environment files and fill in your own values. Then prepare the database and start both apps:

```bash
cd backend
npm run db:push
npm run db:seed
cd ..
npm run dev:all
```

- Frontend: http://localhost:3000
- API: http://localhost:5001/api

## Structure

```
app/               Next.js pages
components/        UI components
backend/src/       Express API, one folder per feature in modules/
backend/prisma/    Database schema and seed scripts
```

See [the deployment guide](docs/DEPLOY.md) for deployment.

## Author

[Loay Essam](https://github.com/Eng-Loay)
