## TinyLink

TinyLink is a tiny bit.ly-style app that lets you shorten URLs, track total clicks, and manage each short code from a polished dashboard. It exposes the exact endpoints described in the assignment so it can be graded automatically.

### Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS 4 for styling
- Prisma + Postgres (Neon-friendly)
- API Routes for `/api/links`, `/api/links/:code`, `/healthz`

### Features

- Create links with optional custom short codes (`[A-Za-z0-9]{6,8}`) and inline validation
- Dashboard lists every link with search, copy buttons, and delete actions
- `/code/:code` stats page with click metrics and timestamps
- `/:code` redirect route that increments click counts and updates last-clicked time
- `/healthz` uptime endpoint used for monitors/autograding

### Quick Start

For detailed step-by-step instructions with exact navigation paths, see **[SETUP_GUIDE.md](./SETUP_GUIDE.md)**.

**Quick setup:**

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   - Copy `env.example` → `.env`
   - Fill in your Neon Postgres `DATABASE_URL`
   - Set `BASE_URL` and `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000`

3. **Run Prisma migrations**
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Start the app**
   ```bash
   npm run dev
   ```

### API reference

| Method | Path              | Description                                 |
| ------ | ----------------- | ------------------------------------------- |
| GET    | `/api/links`      | List all short links                        |
| POST   | `/api/links`      | Create a link. Body: `{ url, code? }`       |
| GET    | `/api/links/:code`| Fetch stats for a specific code             |
| DELETE | `/api/links/:code`| Delete a code (redirect now returns 404)    |
| GET    | `/healthz`        | `{ ok: true, version, uptimeSeconds }`      |
| GET    | `/code/:code`     | Stats page (HTML)                           |
| GET    | `/:code`          | 302 redirect to the target URL              |

All responses conform to the assignment spec (201 on create, 409 on duplicate codes, 404 after delete, etc.).

### Deployment tips

- **Database**: Neon’s free tier Postgres works out of the box. Create a branch database, copy the connection string, and set it as `DATABASE_URL` in Vercel/Render/Railway.
- **App hosting**: the repository is optimized for Vercel (Edge not required). Set `NEXT_PUBLIC_SITE_URL` to your public domain (e.g., `https://tinylink.vercel.app`).
- **Migrations**: run `npx prisma migrate deploy` in your build step or add it as a Vercel/Render start command before `next start`.

### Submission Deliverables

See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for detailed instructions on each step.

**Required items:**

1. **✅ Production URL** - Deployed app (Vercel/Render/Railway)
2. **✅ GitHub Repository** - Public repo with all code
3. **▶️ Video Walkthrough** - 3-5 minute demo covering:
   - Creating/deleting links on dashboard
   - Redirect behavior and click tracking
   - Stats page (`/code/:code`)
   - Health check (`/healthz`)
   - Quick code tour (API routes, components, Prisma schema)
4. **🧠 AI Transcript** - Export of ChatGPT/Cursor conversation

**Submission Template:**
```
- Live URL: https://your-app.vercel.app
- GitHub: https://github.com/yourusername/tinylink
- Video: [Link to Loom/YouTube]
- AI Transcript: [Link or see AI_TRANSCRIPT.md in repo]
```

### Testing

- `npm run lint` – Next.js lint (ESLint 9)
- Manual smoke test steps:
  1. Create a link (with AND without custom code).
  2. Visit `/:code`, ensure redirect increments counts.
  3. Refresh dashboard or open `/code/:code`; verify click count + timestamps.
  4. Delete the link; confirm `/code/:code` and `/:code` now return 404.

### Project structure

- `src/app` – App Router pages and API routes (`/api`, `/code/[code]`, `/[code]`, `/healthz`)
- `src/components` – Client components for the dashboard, table, and forms
- `src/lib` – Prisma client, link services, request validators
- `prisma/schema.prisma` – single `Link` model backing the whole app

### Notes

- The UI is responsive down to 360px wide and shows empty/error/loading states per spec.
- Server actions are not required; the dashboard consumes the same API endpoints that automated tests hit.
- If you need demo data, use Prisma Studio (`npm run db:studio`) and insert records manually.
