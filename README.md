# Brushwise

[![CI](https://github.com/alexanderjonasson/Brushwise/actions/workflows/ci.yml/badge.svg)](https://github.com/alexanderjonasson/Brushwise/actions/workflows/ci.yml)

An AI painting coach for miniature hobbyists. Photograph a miniature you've painted and get a score and concrete tips, get painting recipes built from the paints you already own, and keep track of your collection and your pile of shame.

I've painted miniatures for years and wanted feedback between painting sessions, so I built the tool I wanted myself.

**[Live demo](https://brushwise.vercel.app)**: press *Try it without an account* to get your own demo account with example data.

![The start page: a painted Be'lakor miniature with numbered pins on the wings, head, legs, chains and base, next to the score for each area](docs/home.png)

<p>
  <img src="docs/collection.png" alt="My collection: a photo gallery of miniatures with their paint status, and a form to add one" width="49%" />
  <img src="docs/recipe.png" alt="A painting recipe for Abaddon the Despoiler, with missing paints and a mix from the user's own paints" width="49%" />
</p>

## What it does

- **Feedback on a paint job.** Upload a photo and Claude scores basecoat, shading, highlights, edges and basing, with a tip for each and a short list of what to practise next.
- **Recipes from your own paints.** Name a miniature and a look, and get step-by-step instructions that use what you own, what's missing, and what you could mix instead. Switch the whole recipe between Citadel, Vallejo and The Army Painter.
- **Scan your paint rack or a box.** Claude reads the labels and suggests what to add. Nothing is saved until you've checked it.
- **Collection and pile of shame.** Track every miniature from unpainted to done, with search across 483 miniatures and 167 paints.

Next.js 16, TypeScript, PostgreSQL with Prisma, Better Auth, the Claude API with vision and structured outputs, Vercel Blob for photos, Zod and Tailwind.

## The interesting parts

**The AI can't make things up that break the app.** Every call sends a Zod schema as the required answer format, and the same schema checks the answer when it's read back from the database. Recipes and paint scans can only answer with ids from my own paint list, so Claude can't invent a paint that doesn't exist.

**A race on the last AI request.** Each user gets 10 AI requests a day, each address 20 across all its accounts, and the whole app has a cap too. My first version checked "is there one left?" and then saved the request. In a test, 5 requests sent at once with 1 left let 3 through. Now the request is saved first and then everything up to and including it is counted, in a fixed order, so exactly one request gets the last slot ([`src/lib/ai-usage.ts`](src/lib/ai-usage.ts)).

**Photos.** Phone photos are often 5–10 MB, more than a Vercel function accepts, so the browser makes a smaller JPEG copy before upload. The copy also leaves out what the phone wrote in the file, like where the photo was taken. The server then checks the file's first bytes instead of trusting the file name, and deleting a miniature also deletes its files in Blob.

**A demo you can't break for others.** Visitors upload photos, so a shared demo login would show the next visitor whatever the last one uploaded. Instead *Try it without an account* creates a fresh account with example data, and a daily cron job deletes demo accounts and their files after 24 hours. The demo starts with a real photo of a painted Be'lakor and the feedback it got. That file ships in `public/`, so deleting it and the cron job only ever pass Blob addresses to Blob's `del()`. Above the collection the demo invites you to upload a photo of your own painting and shows how many of today's AI requests are left, so the live AI is one click away.

**Free to develop.** With `AI_MODE=mock` (the default) every AI feature returns a realistic example answer, so development and tests never cost anything. The interface marks example answers clearly.

Every page and action checks the user on the server, and updates filter on both the id and the user id, so someone else's id changes nothing.

## Running it locally

You need Node.js and Docker.

```bash
git clone https://github.com/alexanderjonasson/Brushwise.git
cd Brushwise
cp .env.example .env      # see the comments in the file
npm install
npm run db:up             # PostgreSQL in Docker on port 5434
npm run db:migrate
npm run dev               # http://localhost:3002
```

No API key is needed locally: leave `AI_MODE="mock"`. Photo uploads need a Vercel Blob token.

`npm test` runs the unit tests (Vitest), `npm run typecheck` and `npm run lint` the rest of what CI checks.

`npm run test:e2e` builds the app and runs the Playwright tests against it, in a separate `brushwise_test` database on the same Postgres server, so your own data is never touched. They sign up, add a miniature and change its status, check that one user can't open another user's miniature, walk through the demo and run axe on the start page and the collection. They always use the mock AI, whatever `.env` says. CI runs them on every pull request.

## Notes

The miniature and paint lists are my own (names only), since the publishers have no public APIs, and paint colours are approximations. D&D entries use open-licence (SRD) monster names. Brushwise is a hobby project and isn't affiliated with Games Workshop, Vallejo, The Army Painter or anyone else.
