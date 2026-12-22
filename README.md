# Sales Simulator

Training floor for the LoyaltyPower7 sales team. Reps learn GoHighLevel the way they actually sell (sub-accounts, contacts, conversations, pipelines, calendars, workflows, funnels, and follow-up), then practice calls against a prospect. Workers AI plays the prospect and writes the scorecard when it is available. If the AI binding is missing or the call fails, the same screen falls back to a scripted prospect and a built-in rubric, so local dev and an AI outage still train people.

## Stack

- React + Vite SPA, served as Worker static assets
- Hono API in the same Worker (`worker/index.ts`)
- Cloudflare D1 for trainees, sessions, lesson progress, quizzes, and calls
- Workers AI binding `AI`, model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`

This stays on the Workers + D1 + Workers AI path. Workers and D1 have free tiers. Workers AI includes a daily free allocation and then bills per token. The 70B model is the one this app calls. The practice script does not call it.

## Local setup

Requirements: Node.js 22+, npm.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

Open http://localhost:5173. Enter your name. Use the same name next time to resume that profile. Leave `TEAM_ACCESS_CODE` empty in `.dev.vars` and anyone who can open the URL can join. Set a code when you want to keep random visitors out:

```bash
# .dev.vars
TEAM_ACCESS_CODE=your-shared-code
```

Restart `npm run dev` after changing `.dev.vars`.

`npm run dev` does not log in to Cloudflare. Workers AI has no local simulator, so practice calls use the script and the rubric. After `npx wrangler login`, this uses the live model instead:

```bash
WRANGLER_REMOTE=1 npm run dev
```

That session can spend Workers AI quota.

Other scripts:

| Script | What it does |
| --- | --- |
| `npm test` | Content checks, scripted dialogue, rubric scoring, access-code compare |
| `npm run typecheck` | Regenerates Worker types, then checks the app, Worker, and tests |
| `npm run build` | Client assets plus the Worker bundle |
| `npm run db:migrate:local` | Apply `migrations/` to the local D1 database |
| `npm run preview` | Build and preview the production bundle locally |

The migration command asks you to confirm. Say yes.

## Deploy to Cloudflare

1. `npx wrangler login`
2. The D1 binding in `wrangler.jsonc` is `sales-simulator` (`09c381bd-0d74-4631-9589-5db86e38ce6f`). Do not create a second database.
3. Apply new migrations. `0001_init.sql` is already recorded remotely. Later files add the practice workspace (`0002_sandbox.sql`) and live mission attempts (`0003_live_ghl.sql`):

   ```bash
   npm run db:migrate:remote
   ```

4. Optional shared door code. This is a secret, not a var in the config file:

   ```bash
   npx wrangler secret put TEAM_ACCESS_CODE
   ```

   Skip this and the deployed app stays open to anyone with the URL. Set it before you share the workers.dev hostname.
5. Deploy:

   ```bash
   npm run deploy
   ```

Wrangler prints the `*.workers.dev` URL. The first request to a new subdomain can take a minute.

## Workers Builds (GitHub auto-deploy)

After the repo is on GitHub and `database_id` in `wrangler.jsonc` is the real D1 id:

1. In the Cloudflare dashboard, go to **Workers & Pages** → **Create** → **Import a repository** (or open the Worker → **Settings** → **Builds** → **Connect**).
2. Install and authorize the **Cloudflare Workers & Pages** GitHub app for this repository. Limit it to this repo if the GitHub account has others.
3. Production branch: `main`.
4. Build command: `npm run build`
5. Deploy command: `npx wrangler deploy`

Pushes to `main` build and deploy. The access code is not in git. Set it with `wrangler secret put` (or **Settings → Variables and Secrets**) so later builds keep it. Build-time variables are not the same thing. `TEAM_ACCESS_CODE` has to exist on the Worker at runtime.

If a build fails because it cannot use D1, the Builds API token needs access to D1 as well as Workers scripts. Create the database first, put its id in `wrangler.jsonc`, and confirm the token can deploy that Worker. Details: [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [GitHub integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/).

Preview URLs, if you turn on non-production branch builds, are public unless you add access control.

## Add training later

Lessons and quizzes live in `shared/modules/`. Add a file, export a `Module`, and append it to the array in `shared/modules/index.ts`. Quiz answer keys stay on the server. The API strips them before they reach the browser.

Call scenarios live in `shared/scenarios/`. Each one has the public briefing (persona, difficulty, goals) plus the hidden script, the AI persona, and the lines the rubric suggests. Append it in `shared/scenarios/index.ts`. Do not rename an id after people have saved calls. That id is what D1 stores.

Progress, quiz attempts, and scorecards are in D1, not in those files.

## What a rep sees

- **Floor.** Their lesson count, quiz average, call average, and the next lesson.
- **Learn.** Nine modules. A lesson is steps plus tips. The module ends in a short quiz.
- **Practice.** Nine calls: cold call, inbound follow-up, discovery, demo, price, "send me info", "I have a website person", partner, and close. Text chat, plus mic and spoken replies in Chrome or Edge.
- **Scorecard.** Rapport, discovery, objections, value, and close, with a summary, fixes, better lines, and the transcript. The card says whether the coaching model or the built-in rubric scored it.
- **Sandbox.** Harbor Studio, a practice copy of a client workspace. Scores land on the team board.
- **Live GHL.** Missions in the real LP7 Demo sub-account. Trainees click the matching control on each screenshot, copy exact practice values, and watch a read-only Live Radar while they work. The Worker only reads records that carry the trainee's marker. Set `GHL_PIT` with `npx wrangler secret put GHL_PIT`. `GHL_LOCATION_ID` is already a var in `wrangler.jsonc`. Leave the token unset and live checks stay off.
- **Calling.** Lessons and a Harbor Studio Calling area for the web dialer, click-to-call on a contact, Manual Actions (the power dialer queue), the HighLevel mobile app, browser-versus-forwarding, missed-call text back, voicemail, recording, dispositions, and the note after a call. Booking an appointment starts on the contact: Appointments → + Add.
- **Roles.** New trainees are Sales Agents. Admins are assigned from the manager page. Sales Agents open Contacts, Conversations, Calendars, Opportunities, Payments, and Calling. The other Live GHL areas are Admin only and do not count toward a Sales Agent's finish line.
- **My progress and the manager book.** Each trainee's lessons, calls, Harbor Studio missions, and Live GHL checks are saved. A trainee finishes the floor only when every lesson is complete, every module quiz is at least 70%, every call scenario has a scored session, every Harbor Studio mission is complete, and every Live GHL mission open to their role is passed. Set `MANAGER_CODE` with `npx wrangler secret put MANAGER_CODE` before the next deploy. Wrangler will not deploy while that secret is missing. A missing or blank value keeps the manager page locked, with no way through. Apply `migrations/0004_progress.sql` and `migrations/0005_roles.sql` before that deploy.
- **Team.** Every name on the floor, then a person's modules, call scores, and sandbox missions.
