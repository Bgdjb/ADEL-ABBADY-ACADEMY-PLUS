# ADEL ABBADY ENGLISH ACADEMY

Arabic-first English learning platform. React + TypeScript + Vite + Supabase.

## Run locally
1. Install Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable key. Never put a service-role or secret key in a `VITE_` variable.
3. Run `npm ci`, then `npm run dev`.
4. Run `npm test` for the regression suite and `npm run build` to type-check and create the production build.

The committed `package-lock.json` makes local and CI installs reproducible. Use `npm ci` after pulling dependency changes; use `npm install` only when intentionally updating dependencies.

## Deploy (GitHub Pages)
The GitHub Pages URL for this repository is `https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/`. The Vite base path, PWA manifest, canonical URLs, QR code, sitemap, and update feed must all use that same repository path.

1. Open repository Settings → Pages.
2. Under Build and deployment, set Source to **GitHub Actions** (not Deploy from a branch). The repository root contains Vite source files; serving the root directly causes a blank page because browsers cannot execute TSX source files.
3. The `Build and deploy academy` workflow runs `npm run build` and deploys the generated `dist/` artifact.
4. Keep the repository Actions variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` configured if overriding the safe public defaults.

## Current scope
Authentication, role-aware portal shell, course browsing, teacher course creation, student enrollment, assignments/submissions, parent linked-student view, and admin overview use the existing Supabase schema. This is an initial working foundation, not a claim that all planned LMS capabilities are complete. No service-role key belongs in the browser. Staff roles must be assigned securely by an administrator; never trust a role selected in a public signup form.

## Central content library (Arabic docs: `docs/CONTENT-LIBRARY_AR.md`)
`src/data/academyContentLibrary.ts` holds original, Egyptian-curriculum-aligned content for all eight grades (1st prep → 2nd baccalaureate): grammar rules, vocabulary, MCQ banks, reading passages, writing models, and translation drills. It feeds the Grammar Coach, Exam Bank, homework generator, the El ABBADY FUNNY games, and the AI assistants (including offline knowledge rows). Never copy copyrighted book chapters into it — see the licensing policy in the Arabic doc.

## Help bot and technical support
- `AcademyHelpBot` answers common academy questions locally, so basic help does not depend on an external AI key.
- Unresolved or failed AI conversations can be escalated to a real row in `academy_support_tickets` through the validated, rate-limited `create_academy_support_ticket` RPC. Students can also request a human review explicitly.
- Staff triage tickets in `AcademySupportInbox`; status and resolution changes notify the student in-app. Teachers only see tickets for students within their assigned access scope.
- Generative AI is optional and requires `GEMINI_API_KEY` in Supabase Edge Function secrets. Never place that key in the browser. The FAQ and ticket workflow continue to work without it.

## Database migrations
- `supabase/migrations/` is the authoritative, ordered migration history. Review and test migrations on a backup or staging project before applying them to production.
- `supabase/unapplied_migrations/` contains archived SQL for comparison only; it is not part of the CLI migration run. See its README before reusing any archived statement.
- Browser clients use the publishable key and rely on Row Level Security. Administrative secret keys belong only in Supabase Edge Function secrets.

## Operations extension (December 2026)
The connected Supabase project was extended additively with:
- Academy groups and group membership, with teacher ownership and parent-linked read access.
- Manual payment records in EGP (no card data or payment gateway processing).
- Targeted academy announcements and per-user in-app notifications.
- Issued certificates with unique verification codes and browser print / Save as PDF.
- Course ownership and teacher-scoped access for course units, lessons, resources, assignments, enrollments, question bank, grading, and quiz attempts.
- Parent account self-registration; parent accounts must be linked to a student by academy staff.

All new operational tables have RLS enabled. Existing records and original tables were preserved. See `supabase/migrations/` for the SQL applied to the connected project.

- Student course quizzes use a safe public question view and server-side grading; answer keys are not granted to authenticated browser clients.

- Quiz delivery is via `academy_exam_questions` (security-invoker view) and server-side grading RPC. Authenticated clients cannot select `question_bank.answer_key`; anonymous users cannot invoke grading.
- Teacher access to course content, assignments, enrollments, submissions, and quiz attempts is restricted to courses they created or groups assigned to them.
- Enrollments are unique per student/course; duplicate enroll attempts return an explanatory message.
## Release and installed-app updates
- `main` is the single production source for the public website and installed PWA; old feature branches are historical work branches, not separate live releases.
- The production service worker checks for updates on app startup and when an installed app returns to the foreground. A new release activates the updated worker and refreshes existing tabs.
- The service-worker cache version is advanced with releases so stale application-shell caches are removed. Users need an internet connection once to receive a release; offline mode then uses the most recently cached shell.
