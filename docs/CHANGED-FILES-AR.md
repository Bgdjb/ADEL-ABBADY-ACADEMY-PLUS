# الملفات المتغيرة — آخر الباتشات (مولّد آليًا)

> بيتولّد بأمر `node scripts/changed-files-report.mjs` من `git log` مباشرة — مطابق للتاريخ الفعلي.
> **آخر توليد:** 2026-12-20 · **الفرع:** arena/35d22369-adel-abbady-academy-plus · **آخر كوميت:** 46b1a1c

## `46b1a1c` — pass68: حماية أداء الموبايل + جرد ملفات وتقارير مولّدة آليًا

**التاريخ:** 2026-12-20 · **التغيير:** 43 files changed, 1553 insertions(+), 36 deletions(-)

| الملف | التغيير |
|---|---|
| `docs/FILE-INVENTORY-AR.md` | 606 +++++++++++++++++++++ |
| `docs/CHANGED-FILES-AR.md` | 536 ++++++++++++++++++ |
| `tests/pass68-perf-budget.test.mjs` | 120 ++++ |
| `scripts/file-inventory.mjs` | 94 ++++ |
| `docs/PERF-PHONE-AR.md` | 91 ++++ |
| `scripts/changed-files-report.mjs` | 50 ++ |
| `docs/ACADEMY-UPDATE-2026-12-AR.md` | 20 + |
| `public/sw.js` | 2 +- |
| `src/components/AcademyAccountManager.tsx` | 2 +- |
| `src/components/AcademyCertificateBatch.tsx` | 2 +- |
| `src/components/AcademyCertificateModal.tsx` | 2 +- |
| `src/components/AcademyMediaPlayer.tsx` | 2 +- |
| `src/components/AcademyParentInvite.tsx` | 2 +- |
| `src/components/AcademyQR.tsx` | 2 +- |
| `src/components/AcademyQuickLogin.tsx` | 2 +- |
| `src/components/AcademyStudentHub.tsx` | 2 +- |
| `tests/pass24-menu-and-home.test.mjs` | 2 +- |
| `tests/pass30-course-open-and-writing.test.mjs` | 2 +- |
| `tests/pass31-courses-and-contrast.test.mjs` | 2 +- |
| `tests/pass32-student-courses-motion.test.mjs` | 2 +- |
| `tests/pass33-student-path.test.mjs` | 2 +- |
| `tests/pass34-admin-video-interactive.test.mjs` | 2 +- |
| `tests/pass35-audit-fixes.test.mjs` | 2 +- |
| `tests/pass36-progress-and-art.test.mjs` | 2 +- |
| `tests/pass37-xp-and-fixes.test.mjs` | 2 +- |
| `tests/pass38-cleanup.test.mjs` | 2 +- |
| `tests/pass39-menu-scope-ocr.test.mjs` | 2 +- |
| `tests/pass40-ai-theme-certs.test.mjs` | 2 +- |
| `tests/pass53-course-delete.test.mjs` | 2 +- |
| `...pass54-intake-everywhere-and-auto-bank.test.mjs` | 2 +- |
| `tests/pass55-course-entry-and-covers.test.mjs` | 2 +- |
| `tests/pass56-collapse-and-floating.test.mjs` | 2 +- |
| `tests/pass57-exam-quality.test.mjs` | 2 +- |
| `tests/pass58-curriculum.test.mjs` | 2 +- |
| `tests/pass59-term2-and-summaries.test.mjs` | 2 +- |
| `tests/pass60-reminders-nav-games.test.mjs` | 2 +- |
| `tests/pass61-files-and-review.test.mjs` | 2 +- |
| `tests/pass62-curriculum-full.test.mjs` | 2 +- |
| `tests/pass63-app-name-and-homework.test.mjs` | 2 +- |
| `tests/pass64-server-grading-and-dashboard.test.mjs` | 2 +- |
| `tests/pass65-essay-review-and-print.test.mjs` | 2 +- |
| `tests/pass66-free-plan-and-reports.test.mjs` | 2 +- |
| `tests/pwa-reliability.test.mjs` | 2 +- |

## `de667cd` — pass67: دخول QR ٥ دقايق بدون تغيير باسورد + حارس هوية بصرية + زر رجوع (#67)

**التاريخ:** 2026-12-21 · **التغيير:** 525 files changed, 149940 insertions(+)

| الملف | التغيير |
|---|---|
| `public/academy-social.png` | Bin 0 -> 253444 bytes |
| `public/academy-brand.png` | Bin 0 -> 234205 bytes |
| `docs/brand/academy-logo-master.png` | Bin 0 -> 194986 bytes |
| `public/academy-icon-512.png` | Bin 0 -> 177749 bytes |
| `public/academy-icon-maskable-512.png` | Bin 0 -> 137027 bytes |
| `public/academy-icon.png` | Bin 0 -> 130132 bytes |
| `public/heroes/study-hero-a.webp` | Bin 0 -> 104326 bytes |
| `public/dictionary/adel-academy-dictionary.csv` | 87424 +++++++++++++++++++ |
| `public/heroes/study-hero-b.webp` | Bin 0 -> 86210 bytes |
| `public/heroes/study-hero-c.webp` | Bin 0 -> 78488 bytes |
| `public/heroes/superman-classic.webp` | Bin 0 -> 73398 bytes |
| `public/heroes/hero-team.webp` | Bin 0 -> 66498 bytes |
| `public/heroes/deadpool-hero.webp` | Bin 0 -> 47052 bytes |
| `public/heroes/batman-hero.webp` | Bin 0 -> 44494 bytes |
| `public/heroes/ironman-hero.webp` | Bin 0 -> 41132 bytes |
| `public/heroes/superman-hero.webp` | Bin 0 -> 37934 bytes |
| `public/academy-icon-192.png` | Bin 0 -> 35645 bytes |
| `public/academy-icon-180.png` | Bin 0 -> 32297 bytes |
| `public/academy-icon.webp` | Bin 0 -> 28426 bytes |
| `public/apple-touch-icon.png` | Bin 0 -> 21008 bytes |
| `public/favicon-96.png` | Bin 0 -> 11379 bytes |
| `src/styles.css` | 7743 ++ |
| `public/heroes/hero-2.webp` | Bin 0 -> 6822 bytes |
| `public/heroes/hero-0.webp` | Bin 0 -> 6286 bytes |
| `public/heroes/hero-6.webp` | Bin 0 -> 6170 bytes |
| `public/heroes/hero-9.webp` | Bin 0 -> 6116 bytes |
| `public/heroes/hero-1.webp` | Bin 0 -> 6098 bytes |
| `public/heroes/hero-28.webp` | Bin 0 -> 6072 bytes |
| `public/heroes/hero-7.webp` | Bin 0 -> 6068 bytes |
| `public/heroes/hero-23.webp` | Bin 0 -> 5796 bytes |
| `public/heroes/hero-3.webp` | Bin 0 -> 5720 bytes |
| `public/heroes/hero-30.webp` | Bin 0 -> 5632 bytes |
| `public/heroes/hero-26.webp` | Bin 0 -> 5508 bytes |
| `public/heroes/hero-32.webp` | Bin 0 -> 5502 bytes |
| `public/heroes/hero-25.webp` | Bin 0 -> 5494 bytes |
| `public/heroes/hero-12.webp` | Bin 0 -> 5296 bytes |
| `public/heroes/hero-10.webp` | Bin 0 -> 5292 bytes |
| `public/heroes/hero-4.webp` | Bin 0 -> 5290 bytes |
| `public/heroes/hero-27.webp` | Bin 0 -> 5168 bytes |
| `public/heroes/hero-17.webp` | Bin 0 -> 5068 bytes |
| `public/heroes/hero-11.webp` | Bin 0 -> 4908 bytes |
| `public/heroes/hero-8.webp` | Bin 0 -> 4746 bytes |
| `public/heroes/hero-22.webp` | Bin 0 -> 4672 bytes |
| `public/heroes/hero-14.webp` | Bin 0 -> 4550 bytes |
| `public/heroes/hero-29.webp` | Bin 0 -> 4502 bytes |
| `public/heroes/hero-31.webp` | Bin 0 -> 4354 bytes |
| `public/heroes/hero-5.webp` | Bin 0 -> 4306 bytes |
| `public/heroes/hero-18.webp` | Bin 0 -> 4246 bytes |
| `public/heroes/hero-19.webp` | Bin 0 -> 4086 bytes |
| `public/favicon-48.png` | Bin 0 -> 3954 bytes |
| `public/heroes/hero-16.webp` | Bin 0 -> 3922 bytes |
| `public/heroes/hero-21.webp` | Bin 0 -> 3884 bytes |
| `public/heroes/hero-24.webp` | Bin 0 -> 3872 bytes |
| `public/heroes/hero-33.webp` | Bin 0 -> 3764 bytes |
| `src/data/academy400Ideas.ts` | 3625 + |
| `public/heroes/hero-20.webp` | Bin 0 -> 3604 bytes |
| `public/heroes/hero-15.webp` | Bin 0 -> 3586 bytes |
| `public/heroes/hero-13.webp` | Bin 0 -> 3566 bytes |
| `public/heroes/hero-34.webp` | Bin 0 -> 3558 bytes |
| `package-lock.json` | 2320 + |
| `public/funny/index.html` | 1693 + |
| `docs/ACADEMY-UPDATE-2026-12-AR.md` | 1616 + |
| `src/components/AcademyCourseContents.tsx` | 1001 + |
| `src/components/AcademyCourseEditor.tsx` | 856 + |
| `src/components/AcademyCourseWizard.tsx` | 744 + |
| `public/favicon-32.png` | Bin 0 -> 707 bytes |
| `src/components/AcademyExamBank.tsx` | 701 + |
| `src/data/curriculum/term2.ts` | 602 + |
| `src/data/curriculum/term2b.ts` | 570 + |
| `src/data/curriculum/prep.ts` | 470 + |
| `src/data/curriculum/secondary.ts` | 467 + |
| `src/components/AcademyHomeworkStudio.tsx` | 460 + |
| `docs/ACADEMY-400-FEATURE-ROADMAP.md` | 447 + |
| `...220090000_pass50_exams_certificates_windows.sql` | 447 + |
| `src/components/AcademyExamStudio.tsx` | 408 + |
| `src/App.tsx` | 392 + |
| `src/lib/homeworkStudio.ts` | 381 + |
| `src/components/AcademyStudyStudio.tsx` | 372 + |
| `src/lib/comicCover.ts` | 349 + |
| `src/lib/dictionaryStore.ts` | 345 + |
| `src/components/AcademyWordGames.tsx` | 343 + |
| `src/components/AcademyHelpBot.tsx` | 341 + |
| `...61208215825_academy_core_schema_rls_storage.sql` | 333 + |
| `src/lib/studyStudio.ts` | 330 + |
| `src/components/AcademyCoverStudio.tsx` | 327 + |
| `tests/fixtures/identity-baseline.json` | 326 + |
| `src/lib/lessonSummaryCard.ts` | 323 + |
| `src/components/AcademyKnowledgeLab.tsx` | 322 + |
| `src/components/ElAbbadyFunny.tsx` | 321 + |
| `src/data/curriculum/baccalaureate.ts` | 313 + |
| `src/components/AcademyQuickLogin.tsx` | 307 + |
| `src/components/AcademyOwnerConsole.tsx` | 303 + |
| `src/components/AcademyQuestionIntake.tsx` | 302 + |
| `src/components/CourseCoverArt.tsx` | 295 + |
| `src/components/AcademyStudentAI.tsx` | 291 + |
| `src/lib/smartCourse.ts` | 278 + |
| `supabase/functions/academy-ai-chat/index.ts` | 277 + |
| `.../20261213030015_master_innovation_pack.sql` | 271 + |
| `.../20261213030000_master_innovation_pack.sql` | 270 + |
| `supabase/functions/academy-video-quiz/index.ts` | 266 + |
| `src/components/AcademyYouTubePlayer.tsx` | 263 + |
| `src/components/AcademyCourseManager.tsx` | 258 + |
| `src/components/FantasySquad.tsx` | 255 + |
| `src/components/AcademyMistakeExam.tsx` | 254 + |
| `src/lib/aiPractice.ts` | 249 + |
| `src/components/AcademySpeakLab.tsx` | 247 + |
| `src/lib/homeworkRunner.ts` | 242 + |
| `src/components/AcademySpellingBee.tsx` | 237 + |
| `src/components/AcademyPhrasebook.tsx` | 236 + |
| `...230000_pass52_manual_publish_and_mcq_intake.sql` | 236 + |
| `docs/COMPETITIVE_FEATURE_AUDIT_AR.md` | 235 + |
| `src/components/AcademyDictionaryImport.tsx` | 234 + |
| `src/components/AcademyLessonSummaries.tsx` | 233 + |
| `src/lib/media.ts` | 230 + |
| `src/components/AcademyMinuteChallenge.tsx` | 229 + |
| `src/components/AcademyAITeam.tsx` | 224 + |
| `src/components/AcademyHomeworkRunner.tsx` | 222 + |
| `src/data/academyDictionary.ts` | 218 + |
| `src/components/AcademyImageText.tsx` | 214 + |
| `...1217120000_secure_support_ticket_escalation.sql` | 211 + |
| `src/components/AcademyGrammarCoach.tsx` | 210 + |
| `src/lib/examQuality.ts` | 208 + |
| `tests/pass45-content-gate-homework.test.mjs` | 204 + |
| `docs/COMPETITOR_BENCHMARK_AR.md` | 199 + |
| `src/components/AcademySuggestions.tsx` | 198 + |
| `src/components/AcademyWorkspace.tsx` | 191 + |
| `src/components/AcademyEssayReview.tsx` | 189 + |
| `...20261209000828_academy_operations_extension.sql` | 189 + |
| `src/components/AcademySentenceStrip.tsx` | 188 + |
| `src/lib/courseGate.ts` | 188 + |
| `docs/ACADEMY-AUDIT-AR.md` | 187 + |
| `src/components/AcademyAccountManager.tsx` | 186 + |
| `src/components/AcademyFlashcards.tsx` | 186 + |
| `docs/IMPLEMENTATION_STATUS_AR.md` | 182 + |
| `src/lib/examIntake.ts` | 182 + |
| `scripts/brand/build-icons.mjs` | 181 + |
| `docs/CURRICULUM-ENGLISH-AR.md` | 180 + |
| `src/components/PracticeLab.tsx` | 179 + |
| `tests/pwa-reliability.test.mjs` | 178 + |
| `src/components/AcademyDictionary.tsx` | 174 + |
| `src/components/AcademyAccountHub.tsx` | 172 + |
| `scripts/weekly-reports.mjs` | 170 + |
| `src/components/AcademyReminders.tsx` | 170 + |
| `supabase/functions/academy-student-signup/index.ts` | 169 + |
| `.../functions/academy-video-knowledge/index.ts` | 167 + |
| `tests/pass52-manual-publish-and-intake.test.mjs` | 167 + |
| `tests/auth-reliability.test.mjs` | 165 + |
| `src/components/AcademyFreePlan.tsx` | 164 + |
| `public/sw.js` | 162 + |
| `src/components/AcademyAssignmentStudio.tsx` | 162 + |
| `src/lib/studentXp.ts` | 162 + |
| `...atomic_course_cloning_and_signup_rate_limit.sql` | 162 + |
| `...pass54-intake-everywhere-and-auto-bank.test.mjs` | 161 + |
| `docs/MASTER_PLATFORM_EVOLUTION_PROMPT_AR.md` | 152 + |
| `src/components/AcademyCertificateBatch.tsx` | 152 + |
| `supabase/functions/academy-cover/index.ts` | 152 + |
| `supabase/functions/academy-ocr/index.ts` | 152 + |
| `src/lib/examBankAuto.ts` | 150 + |
| `...2_academy_course_access_and_teacher_scoping.sql` | 150 + |
| `src/components/AcademySentences.tsx` | 149 + |
| `.../20261221120000_pass64_homework_autograde.sql` | 149 + |
| `tests/pass55-course-entry-and-covers.test.mjs` | 149 + |
| `src/lib/intakeSink.ts` | 147 + |
| `supabase/functions/academy-qr-login/index.ts` | 147 + |
| `tests/identity-guard.test.mjs` | 147 + |
| `tests/pass46-comic-covers-knowledge.test.mjs` | 144 + |
| `src/components/AcademySupportInbox.tsx` | 141 + |
| `src/lib/curriculum.ts` | 141 + |
| `...derboard_privileged_logic_to_private_schema.sql` | 140 + |
| `src/components/AcademyCommandPalette.tsx` | 139 + |
| `src/components/AcademyProgressionHub.tsx` | 137 + |
| `src/components/AcademyStudentSnapshot.tsx` | 137 + |
| `src/main.tsx` | 137 + |
| `src/lib/security.ts` | 134 + |
| `docs/ACADEMY-MASTER-ORGANIZATION-PLAN.md` | 133 + |
| `tests/pass49-delete-choose-covers.test.mjs` | 132 + |
| `src/components/AcademyStudentXP.tsx` | 129 + |
| `docs/DOMAIN-AR.md` | 128 + |
| `src/components/AcademyStudentQuickHub.tsx` | 127 + |
| `src/lib/knowledgeBase.ts` | 126 + |
| `src/components/AcademyScaleCenter.tsx` | 124 + |
| `src/lib/courseIdentity.ts` | 123 + |
| `index.html` | 122 + |
| `src/data/englishCurriculum.ts` | 122 + |
| `tests/pass51-security-and-ux.test.mjs` | 122 + |
| `src/components/AcademyCertificateModal.tsx` | 121 + |
| `tests/pass63-app-name-and-homework.test.mjs` | 121 + |
| `...1213020657_academy_fantasy_league_per_grade.sql` | 120 + |
| `src/components/AcademySkills.tsx` | 118 + |
| `src/data/academySentences.ts` | 115 + |
| `src/lib/reminders.ts` | 115 + |
| `src/components/AcademyBrandProfile.tsx` | 114 + |
| `...04623_academy_interaction_challenges_points.sql` | 113 + |
| `tests/pass50-exams-and-flow.test.mjs` | 113 + |
| `src/components/AcademyQR.tsx` | 112 + |
| `tests/pass56-collapse-and-floating.test.mjs` | 109 + |
| `src/lib/floatingDrag.ts` | 108 + |
| `src/lib/questionGenerator.ts` | 108 + |
| `...dance_and_skill_progress_to_assigned_groups.sql` | 108 + |
| `...dance_and_skill_progress_to_assigned_groups.sql` | 107 + |
| `tests/pass58-curriculum.test.mjs` | 107 + |
| `src/components/AcademyDesignerBot.tsx` | 106 + |
| `src/components/AcademyTeacherHub.tsx` | 106 + |
| `tests/pass59-term2-and-summaries.test.mjs` | 105 + |
| `src/components/AcademyEcosystem.tsx` | 104 + |
| `tests/pass47-auto-ai.test.mjs` | 104 + |
| `src/lib/speech.ts` | 103 + |
| `tests/home-comic-ui.test.mjs` | 103 + |
| `...w_admin_role_assignment_for_active_accounts.sql` | 102 + |
| `tests/pass44-course-factory.test.mjs` | 102 + |
| `tests/pass65-essay-review-and-print.test.mjs` | 102 + |
| `src/components/AcademyFantasyLeague.tsx` | 100 + |
| `src/data/academyWordCards.ts` | 100 + |
| `...0_scope_academy_asset_access_to_enrollments.sql` | 100 + |
| `src/lib/bundledDictionary.ts` | 99 + |
| `...93000_pass53_course_delete_actually_deletes.sql` | 98 + |
| `tests/pass43-study-studio.test.mjs` | 97 + |
| `tests/pass66-free-plan-and-reports.test.mjs` | 97 + |
| `tests/pass60-reminders-nav-games.test.mjs` | 95 + |
| `src/components/AcademyDailyAIStudio.tsx` | 94 + |
| `src/components/AcademyMasterInnovation.tsx` | 93 + |
| `scripts/site-url.mjs` | 92 + |
| `src/lib/courseFactory.ts` | 92 + |
| `src/lib/resultPrint.ts` | 91 + |
| `src/components/PwaInstall.tsx` | 89 + |
| `src/lib/videoQuiz.ts` | 89 + |
| `tests/pass53-course-delete.test.mjs` | 89 + |
| `src/components/AcademyTeacherSignature.tsx` | 88 + |
| `src/components/AcademyVideoQuiz.tsx` | 87 + |
| `.../20261215193000_secure_parent_qr_invites.sql` | 87 + |
| `...re_student_quiz_delivery_and_server_grading.sql` | 86 + |
| `...6133000_fix_parent_invite_consumption_order.sql` | 86 + |
| `tests/ai-art-codes-and-domain.test.mjs` | 86 + |
| `...030036_master_innovation_security_hardening.sql` | 85 + |
| `..._secure_database_role_lookup_and_role_guard.sql` | 84 + |
| `...2241_teacher_voice_notes_for_parent_reports.sql` | 84 + |
| `...031000_master_innovation_security_hardening.sql` | 84 + |
| `tests/pass24-menu-and-home.test.mjs` | 84 + |
| `tests/pass57-exam-quality.test.mjs` | 83 + |
| `src/lib/courseAdmin.ts` | 82 + |
| `src/lib/support.ts` | 82 + |
| `src/components/AcademyStaffHome.tsx` | 81 + |
| `src/components/AcademyStoryStudio.tsx` | 81 + |
| `src/components/AcademyStudentHub.tsx` | 81 + |
| `src/components/UnifiedAppSuite.tsx` | 81 + |
| `docs/MASTER_INNOVATION_PACK.md` | 80 + |
| `src/lib/localCertificates.ts` | 80 + |
| `tests/automation.test.mjs` | 80 + |
| `tests/pass64-server-grading-and-dashboard.test.mjs` | 80 + |
| `tests/pass41-qr-login.test.mjs` | 78 + |
| `.github/workflows/deploy.yml` | 77 + |
| `src/components/AcademyOperations.tsx` | 77 + |
| `src/lib/autoKnowledge.ts` | 77 + |
| `tests/chibi-identity.test.mjs` | 77 + |
| `src/components/LazyAcademy.tsx` | 76 + |
| `src/lib/academyAutomation.ts` | 76 + |
| `tests/pass48-student-ease.test.mjs` | 76 + |
| `tests/pass62-curriculum-full.test.mjs` | 76 + |
| `tests/pass67-qr-expiry.test.mjs` | 76 + |
| `tests/pass61-files-and-review.test.mjs` | 75 + |
| `src/components/AcademyNotes.tsx` | 74 + |
| `.github/workflows/rollback.yml` | 73 + |
| `src/components/AcademyGuide.tsx` | 73 + |
| `.../20261221150000_pass65_exam_essay_scoring.sql` | 73 + |
| `tests/grade-courses-and-certificates.test.mjs` | 73 + |
| `docs/ACADEMY-DETAILED-AUDIT-2026-12-13.md` | 72 + |
| `docs/ACADEMY-SCALE-READINESS.md` | 72 + |
| `...013044_weekly_academic_digest_notifications.sql` | 72 + |
| `tests/site-identity-google.test.mjs` | 72 + |
| `src/components/AcademyCommunityHub.tsx` | 71 + |
| `src/components/AcademyUpgradeMap.tsx` | 71 + |
| `src/components/ChibiHero.tsx` | 71 + |
| `...20261208230325_academy_signup_approval_flow.sql` | 71 + |
| `...ish_verified_platform_owner_and_guard_roles.sql` | 71 + |
| `...ish_verified_platform_owner_and_guard_roles.sql` | 70 + |
| `public/manifest.webmanifest` | 69 + |
| `tests/pass27-course-identity.test.mjs` | 69 + |
| `tests/pass42-ai-health-ui.test.mjs` | 69 + |
| `tests/support-escalation.test.mjs` | 69 + |
| `...timize_fantasy_and_margin_note_rls_policies.sql` | 68 + |
| `docs/LAUNCH_AND_MARKETING_PLAN_AR.md` | 67 + |
| `src/components/AcademyHeroHall.tsx` | 67 + |
| `src/components/AiToolArt.tsx` | 67 + |
| `...4421_secure_role_helpers_and_storage_access.sql` | 67 + |
| `tests/pass30-course-open-and-writing.test.mjs` | 67 + |
| `.github/workflows/daily-academy-health.yml` | 66 + |
| `src/components/AcademyMediaPlayer.tsx` | 66 + |
| `...sion_moderation_appeals_and_funny_workspace.sql` | 66 + |
| `tests/student-delight.test.mjs` | 66 + |
| `tests/teacher-hub-and-certificates.test.mjs` | 65 + |
| `src/components/AcademyVocabularyLab.tsx` | 64 + |
| `...240_academy_private_question_import_storage.sql` | 64 + |
| `src/components/AcademyLearningStudio.tsx` | 63 + |
| `src/components/AcademyMethodology.tsx` | 63 + |
| `src/components/AcademyParentInvite.tsx` | 63 + |
| `..._assignment_answer_keys_and_student_support.sql` | 63 + |
| `...antasy_league_score_calculation_and_ranking.sql` | 63 + |
| `src/components/AcademyTeacherBenchmark.tsx` | 62 + |
| `tests/dictionary-import.test.mjs` | 62 + |
| `docs/FREE-PLAN-2026-AR.md` | 61 + |
| `src/components/AcademyStudentLearning.tsx` | 61 + |
| `src/components/AcademyMediaEmbed.tsx` | 60 + |
| `tests/student-access.test.mjs` | 60 + |
| `.../20261209020000_student_mistake_remediation.sql` | 59 + |
| `tests/pass25-hub-and-art.test.mjs` | 59 + |
| `tests/pass39-menu-scope-ocr.test.mjs` | 58 + |
| `.../20261217050401_grade_resource_library.sql` | 57 + |
| `tests/bundled-dictionary.test.mjs` | 57 + |
| `tests/pass37-xp-and-fixes.test.mjs` | 57 + |
| `tests/speak-and-exams.test.mjs` | 57 + |
| `src/components/AcademyChallengeCenter.tsx` | 56 + |
| `...rent_report_visibility_and_workflow_indexes.sql` | 56 + |
| `tests/fantasy-and-wordbank.test.mjs` | 56 + |
| `tests/pass26-smart-courses.test.mjs` | 56 + |
| `tests/pass31-courses-and-contrast.test.mjs` | 56 + |
| `...r_profile_scope_and_parent_academics_access.sql` | 55 + |
| `...tudent_signup_profile_track_and_rate_limits.sql` | 55 + |
| `...19090000_comic_covers_and_academy_knowledge.sql` | 55 + |
| `README.md` | 54 + |
| `tests/academy-scale.test.mjs` | 54 + |
| `tests/pass28-course-wizard.test.mjs` | 54 + |
| `tests/pass33-student-path.test.mjs` | 54 + |
| `src/components/AcademyWidgets.tsx` | 53 + |
| `src/lib/courseProgress.ts` | 52 + |
| `...ict_student_courses_and_enrollment_by_grade.sql` | 52 + |
| `..._admin_review_for_parent_and_teacher_signup.sql` | 52 + |
| `tests/pass40-ai-theme-certs.test.mjs` | 52 + |
| `tests/csv.test.mjs` | 51 + |
| `public/share-system.js` | 50 + |
| `src/lib/aiHealth.ts` | 50 + |
| `...up_profile_metadata_and_keep_account_status.sql` | 50 + |
| `tests/pass32-student-courses-motion.test.mjs` | 50 + |
| `tests/ai-toolkit-and-voices.test.mjs` | 49 + |
| `docs/ACADEMY-WEEKLY-REPORTS.md` | 48 + |
| `docs/SECURITY.md` | 48 + |
| `src/components/AcademyParentReports.tsx` | 48 + |
| `src/components/AcademyTeacherLaunchpad.tsx` | 48 + |
| `tests/pass29-inline-course-editor.test.mjs` | 48 + |
| `docs/ROLLBACK-AR.md` | 47 + |
| `src/components/AcademyTeacherWorkbench.tsx` | 47 + |
| `.../20261219120000_teacher_parity_with_admin.sql` | 47 + |
| `...090000_pass51_security_and_minute_challenge.sql` | 47 + |
| `tests/learning-protection.test.mjs` | 47 + |
| `tests/owner-security.test.mjs` | 47 + |
| `tests/pass34-admin-video-interactive.test.mjs` | 47 + |
| `tests/study-motivation.test.mjs` | 47 + |
| `...demy_group_leaderboard_and_challenge_points.sql` | 46 + |
| `tests/deployment-config.test.mjs` | 46 + |
| `tests/question-generator.test.mjs` | 46 + |
| `src/components/AcademyMotivationBar.tsx` | 45 + |
| `...115224_notify_student_and_parent_after_quiz.sql` | 45 + |
| `...r_profile_scope_and_parent_academics_access.sql` | 45 + |
| `...160000_notify_student_and_parent_after_quiz.sql` | 44 + |
| `src/components/AcademyStudyMotivation.tsx` | 42 + |
| `...15948_student_parent_portal_access_policies.sql` | 42 + |
| `...13015740_daily_student_motivation_campaigns.sql` | 42 + |
| `tests/home-refresh-and-roles.test.mjs` | 42 + |
| `.github/workflows/weekly-parent-reports.yml` | 40 + |
| `public/404.html` | 40 + |
| `public/learn/vocabulary-review.html` | 40 + |
| `src/components/AcademyStudentProfile.tsx` | 40 + |
| `src/data/curriculum/types.ts` | 40 + |
| `...3032028_index_remaining_public_foreign_keys.sql` | 40 + |
| `..._discussion_restriction_rls_without_definer.sql` | 39 + |
| `src/components/AcademyCapacityCenter.tsx` | 38 + |
| `public/dictionary/index.html` | 37 + |
| `scripts/refresh-identity-baseline.mjs` | 37 + |
| `tests/funny-hub-resilience.test.mjs` | 37 + |
| `tests/pass35-audit-fixes.test.mjs` | 37 + |
| `.../20261215214500_fantasy_elabbady_scoring_v2.sql` | 36 + |
| `public/dictionary/index.json` | 35 + |
| `src/components/EnglishManHero.tsx` | 35 + |
| `...11640_academy_personal_workspace_cloud_sync.sql` | 35 + |
| `...1217230000_courses_grade_scope_for_students.sql` | 35 + |
| `...30000_academy_personal_workspace_cloud_sync.sql` | 35 + |
| `tests/account-control.test.mjs` | 35 + |
| `tests/site-url.test.mjs` | 35 + |
| `docs/ADMIN_SETUP_AR.md` | 33 + |
| `src/components/AcademyComicGallery.tsx` | 33 + |
| `src/components/AcademyComicTrailer.tsx` | 33 + |
| `tests/branding.test.mjs` | 33 + |
| `tests/hero-and-basepath.test.mjs` | 33 + |
| `tests/personal-vocabulary.test.mjs` | 33 + |
| `.github/workflows/ci.yml` | 32 + |
| `.../20261209014651_academy_ai_task_queue.sql` | 32 + |
| `docs/DEEP-RESEARCH-DELIGHT-AR.md` | 31 + |
| `public/academy-icon.svg` | 31 + |
| `public/favicon.svg` | 31 + |
| `src/components/AcademyFocusCenter.tsx` | 31 + |
| `...221_notify_admin_on_pending_account_request.sql` | 31 + |
| `...0261213004137_academy_shared_app_workspaces.sql` | 31 + |
| `...000_notify_admin_on_pending_account_request.sql` | 31 + |
| `src/components/AcademyDailyRoutine.tsx` | 30 + |
| `src/components/AcademyPersonalizer.tsx` | 30 + |
| `...n_enrollment_visibility_and_quiz_role_guard.sql` | 30 + |
| `.../20261209030000_academy_ai_task_queue.sql` | 30 + |
| `...0261213000000_academy_shared_app_workspaces.sql` | 30 + |
| `tests/pass36-progress-and-art.test.mjs` | 29 + |
| `docs/brand/academy-social.svg` | 28 + |
| `src/components/AcademyWordOfDay.tsx` | 28 + |
| `...20261209001022_enable_parent_account_signup.sql` | 28 + |
| `...5_seed_arabic_speaker_english_error_library.sql` | 28 + |
| `tests/pass38-cleanup.test.mjs` | 28 + |
| `src/components/AcademyModerationCenter.tsx` | 27 + |
| `src/components/AcademyStudyCoach.tsx` | 27 + |
| `...3020056_automatic_perfect_exam_certificates.sql` | 27 + |
| `docs/SCALE-500-AR.md` | 26 + |
| `src/components/AcademyTeacherTools.tsx` | 26 + |
| `...01135_optimize_announcement_access_policies.sql` | 26 + |
| `tests/atomic-operations.test.mjs` | 26 + |
| `scripts/brand/README.md` | 25 + |
| `.../20261209001900_course_scheduled_pricing.sql` | 25 + |
| `tests/code-splitting.test.mjs` | 25 + |
| `tests/teacher-studio-editing.test.mjs` | 25 + |
| `src/lib/csv.ts` | 24 + |
| `.../20261209011821_course_scheduled_pricing.sql` | 24 + |
| `vite.config.ts` | 24 + |
| `tests/teacher-launchpad.test.mjs` | 23 + |
| `...209142244_backfill_missing_academy_profiles.sql` | 22 + |
| `src/components/AcademyShowcase.tsx` | 21 + |
| `...tighten_student_grade_and_assignment_access.sql` | 21 + |
| `src/components/AcademyDesignStudio.tsx` | 20 + |
| `...59_academy_media_and_challenge_policy_fixes.sql` | 20 + |
| `.../20261217045600_leader_certificates.sql` | 20 + |
| `tests/youtube-embed.test.mjs` | 20 + |
| `public/academy-trophy-hero.svg` | 19 + |
| `public/learn/third-secondary.html` | 19 + |
| `src/components/AcademyUpdates.tsx` | 19 + |
| `...ow_students_to_read_published_lesson_assets.sql` | 19 + |
| `.../20261209010000_course_pricing.sql` | 19 + |
| `docs/MIGRATION_HISTORY_RECONCILIATION_AR.md` | 18 + |
| `...0261208230336_allow_admin_account_approvals.sql` | 18 + |
| `public/academy-splash.svg` | 17 + |
| `tests/practice-lab.test.mjs` | 17 + |
| `public/learn/how-to-study-english.html` | 16 + |
| `public/learn/english-grammar.html` | 15 + |
| `...61209004737_academy_challenge_review_fields.sql` | 15 + |
| `..._margin_notes_to_student_and_assigned_staff.sql` | 15 + |
| `public/learn/third-secondary-english.html` | 14 + |
| `public/learn/index.html` | 13 + |
| `src/lib/supabase.ts` | 13 + |
| `.gitignore` | 12 + |
| `public/sitemap.xml` | 12 + |
| `...0827_optimize_remaining_foreign_key_indexes.sql` | 12 + |
| `public/heroes/spider-hero.svg` | 11 + |
| `...3031850_allow_students_private_margin_notes.sql` | 11 + |
| `src/vite-env.d.ts` | 10 + |
| `...14152927_academy_moderation_self_status_rpc.sql` | 10 + |
| `tests/student-learning-progress.test.mjs` | 10 + |
| `public/dictionary/README.md` | 9 + |
| `...t_payment_history_to_owner_parent_and_admin.sql` | 9 + |
| `src/components/AcademySplashScreen.tsx` | 7 + |
| `src/lib/brand.ts` | 7 + |
| `.../20261217231500_pass52_course_exam_window.sql` | 7 + |
| `.../20261218120000_lessons_manual_lock.sql` | 7 + |
| `public/covers/exam.svg` | 6 + |
| `public/covers/grammar.svg` | 6 + |
| `public/covers/listening.svg` | 6 + |
| `public/covers/reading.svg` | 6 + |
| `public/covers/vocabulary.svg` | 6 + |
| `public/covers/writing.svg` | 6 + |
| `...0261210112521_grant_anon_role_helper_access.sql` | 6 + |
| `...45_simplify_moderation_restriction_policies.sql` | 6 + |
| `..._admin_review_of_any_moderation_restriction.sql` | 6 + |
| `public/.well-known/security.txt` | 5 + |
| `public/academy-social.svg` | 5 + |
| `.../20261210121130_add_student_grade_level.sql` | 5 + |
| `...0261210140000_grant_anon_role_helper_access.sql` | 5 + |
| `.../20261210203000_add_student_grade_level.sql` | 5 + |
| `supabase/unapplied_migrations/README.md` | 5 + |
| `...0261209004836_academy_security_lint_cleanup.sql` | 4 + |
| `public/learn/about.html` | 3 + |
| `public/learn/faq.html` | 3 + |
| `public/robots.txt` | 3 + |
| `.env.example` | 2 + |
| `.env.production` | 2 + |
| `package.json` | 1 + |
| `public/academy-brand.svg` | 1 + |
| `public/comic/exam-arena.svg` | 1 + |
| `public/comic/grammar-lab.svg` | 1 + |
| `public/comic/hero-teacher.svg` | 1 + |
| `public/comic/listening-zone.svg` | 1 + |
| `public/comic/word-power.svg` | 1 + |
| `public/dictionary/letter-a.json` | 1 + |
| `public/dictionary/letter-b.json` | 1 + |
| `public/dictionary/letter-c.json` | 1 + |
| `public/dictionary/letter-d.json` | 1 + |
| `public/dictionary/letter-e.json` | 1 + |
| `public/dictionary/letter-f.json` | 1 + |
| `public/dictionary/letter-g.json` | 1 + |
| `public/dictionary/letter-h.json` | 1 + |
| `public/dictionary/letter-i.json` | 1 + |
| `public/dictionary/letter-j.json` | 1 + |
| `public/dictionary/letter-k.json` | 1 + |
| `public/dictionary/letter-l.json` | 1 + |
| `public/dictionary/letter-m.json` | 1 + |
| `public/dictionary/letter-n.json` | 1 + |
| `public/dictionary/letter-o.json` | 1 + |
| `public/dictionary/letter-other.json` | 1 + |
| `public/dictionary/letter-p.json` | 1 + |
| `public/dictionary/letter-q.json` | 1 + |
| `public/dictionary/letter-r.json` | 1 + |
| `public/dictionary/letter-s.json` | 1 + |
| `public/dictionary/letter-t.json` | 1 + |
| `public/dictionary/letter-u.json` | 1 + |
| `public/dictionary/letter-v.json` | 1 + |
| `public/dictionary/letter-w.json` | 1 + |
| `public/dictionary/letter-x.json` | 1 + |
| `public/dictionary/letter-y.json` | 1 + |
| `public/dictionary/letter-z.json` | 1 + |
| `public/heroes/ironman-hero.svg` | 1 + |
| `public/heroes/superman-hero.svg` | 1 + |
| `public/stickers/book.svg` | 1 + |
| `public/stickers/lightning.svg` | 1 + |
| `public/stickers/medal.svg` | 1 + |
| `public/stickers/spark.svg` | 1 + |
| `...nts_auto_activate_teachers_require_approval.sql` | 1 + |
| `...001148_prevent_duplicate_course_enrollments.sql` | 1 + |
| `.../20261209125818_add_parent_whatsapp_contact.sql` | 1 + |
| `.../20261213014307_lesson_quality_sources.sql` | 1 + |
| `.../20261213015702_add_student_gender.sql` | 1 + |
| `...3020908_fantasy_season_2026_2027_start_date.sql` | 1 + |
| `.../202612130001_lesson_quality_sources.sql` | 1 + |
| `tsconfig.app.json` | 1 + |
| `tsconfig.json` | 1 + |
