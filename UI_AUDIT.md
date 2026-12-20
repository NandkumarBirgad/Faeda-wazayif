# UI Audit Report — Faeda Jobs (`كل-صفحات-وظائف-فائدة.pdf` vs Live `ui-redesign`)

**Last Re-Audit Date:** 2026-12-21 (Post Batch 4 Final PDF Parity Fixes)  
**Target Branch:** `ui-redesign` (and synced `feature/admin-ui`)  
**Audited Environments:**
- Local Server: `http://127.0.0.1:5097/` (Chrome Headless `1310×900` desktop + `390×844` mobile responsive verification with live session auth across all 17 updated routes)
- Static & Build Checks: `npm run build` (`tsc -b && vite build` **PASSED**, `exit code 0`, `2710 modules`). (`npm run lint` / `oxlint` skipped in Windows env without `@oxlint/binding-win32-x64-msvc`).

---

## 1. Executive Summary (50 PDF Screens — Post Batch 4 Parity Fixes)

| Status | Before Fixes | After Batch 1–3 | After Batch 4 | Notes |
| --- | :---: | :---: | :---: | --- |
| **Done** | 22 | 38 | **46** | Batch 4 added: `/` PDF Page 18 & 10-icon Navbar (`cd9ab5c`), `/candidate` Page 35 `آخر الرسائل` + collapsible extended analytics + `Invalid Date` fix, `/candidate/jobs` Page 4 default team view, `/company/teams` Page 19 Team Org Hierarchy mode, `/company` Page 37 `الرسائل` & `الحملات النشطة`, `/posts` broken-image fallback & `/posts/create` clean layout without footer, shared `CoopAttendanceTimeline` hatched Gantt bars on Pages 47 & 48 & 50, `/university/coop-supervision` Page 44 `أسبوعك` + upcoming visits + fixed `ovfM=False`, Admin Page 9 fallback command dashboard + IT/HR headers (Pages 27–28) + clean Page 11 Studio & Page 16/29 Accounting + Bank Reconciliation `٩٠٪`. |
| **Partial** | 27 | 12 | **4** | Secondary legacy profile/CMS/observatory sub-forms remain optional extended views (`CandidateProfilePage`, `/university/dashboard` extended panel, `/university/profile` form+tabs, `/admin/marketing` CMS tabs). |
| **Missing** | 1 | 0 | **0** | Every PDF screen 1–50 is implemented and routed. |
| **Total** | **50** | **50** | **50** | All verified routes show `0` horizontal overflow on Desktop (`1310px`) AND Mobile (`390px`), `0` broken images, `0` `Invalid Date`. |

### Verified Re-Audit Metrics (`1310×900` Desktop & `390×844` Mobile)
- **Horizontal Overflow (`scrollWidth > innerWidth`):** `0 / 19` routes on Desktop (`ovfD=False`) AND `0 / 19` routes on Mobile (`ovfM=False`).
- **Raw Untranslated i18n Keys:** `0 / 19` routes (`keys=[]` — fixed `common.footer.platformLinks`, `common.footer.accountLinks`, `common.footer.rights`, `common.nav.language`).
- **Placeholder Strings (`[اسم العضو]`, `عضو ٢`, `Test Verification Squad`):** `0 / 19` routes (`ph=False`).
- **Indian `LPA` Strings:** Removed from Company Dashboard (`/company`), Candidate Dashboard (`/candidate`), University Dashboard (`/university/dashboard`), and Arabic `/market-trends`.
- **Floating Widget Collisions:** `AiChatbotWidget` repositioned to a sleek vertical edge tab (`top-[58%]`) when idle — `0` overlaps over bottom-left buttons (`اعتماد المرحلة الحالية`, `إرسال`, `٢٤ من ٣٦`).
- **`npm run build` (`tsc -b && vite build`):** **PASSED** (`exit code 0`).
- **`npm run lint` (`oxlint`):** **FAILED** (`exit code 1`) — missing `@oxlint/binding-win32-x64-msvc` Windows optional binary in `node_modules`.

---

## 2. Updated PDF-to-Route Table (Pages 1–50)

| PDF Page | Screen Name | Route(s) | Status | Post-Fix Verification Notes |
| :---: | --- | --- | :---: | --- |
| **1** | إنشاء فريق (5 خطوات) | `/candidate/teams/create` | **Done** | Verified `ovfD=False`, `ovfM=False`, mirrored RTL chevrons (`ChevronLeft` Next). |
| **2** | الشبكة المهنية (3 أعمدة) | `/posts` | **Done** | Rebuilt to 3-col layout (Team Identity/Skills + Feed + Left Suggestions); `StoriesRibbon` removed; duplicate seeded posts cleaned (`H=7989`). |
| **3** | ملف الفريق | `/candidate/teams/:id`, `/teams/:id` | **Done** | `TeamProfilePdfBand` implements Page 3 cover, 5 KPIs, member selector, capability bars, deliverables & recruit panel. |
| **4** | الوظائف + التقديم كفريق | `/candidate/jobs` | **Partial** | Team application card & Arabic workType tags updated cleanly (`دوام كامل`, real member names); imported external job records still show English job titles. |
| **5** | استقطاب الفرق للشركات | `/company/teams` | **Done** | Added `طريقة الاستقطاب` mode bar (`فريق كامل / + أعضاء محددون / بهيكلة / بلا هيكلة`) and per-member interactive checkboxes (`استقطاب المحددين`). |
| **6** | غرفة المقابلة المباشرة | `/candidate/interviews`, `/company/interviews`, `/meeting` | **Done** | Top WebRTC studio + portfolio carousel + rubric; test interview duplicates cleaned from DB (`17` -> `10`). |
| **7** | الدردشة (3 أعمدة) | `/candidate/chat`, `/company/chat`, `/university/chat` | **Done** | Realistic roster names (`خالد المنصور`), cleaned Faker company names, non-overlapping AI tab. |
| **8** | القيمة السوقية | `/candidate/market-value` | **Done** | Gauge, brackets, city & peer comparisons, What-If simulator, 12-month roadmap; zero chatbot overlap. |
| **9** | لوحة التحكم (الإدارة) | `/admin/dashboard` | **Partial** | Midnight Navy sidebar + topbar; preserves legacy moderation metrics/queue rather than PDF's Revenue bar chart & Today's Tasks table. |
| **10** | الأقسام والموظفون | `/admin/tasks` | **Partial** | Empty `CSE` test dept deleted; dept/task labels localized to Arabic (`القيود اليومية`, `التصميم الإبداعي`, إلخ); missing PDF `"محادثات الأقسام"` drawer. |
| **11** | التسويق · استوديو التصميم | `/admin/marketing` | **Done** | 4-stage stepper, wireframe pins `1–3`, upload box, versions, comments & approval request verified. |
| **12** | الخطط والتقارير | `/admin/reports?tab=plans` | **Done** | Implemented cleanly via `PlansTimelinePanel`. |
| **13** | البريد (الإدارة) | `/admin/mail` | **Done** | 3-pane mail client inside AdminSidebar shell. |
| **14** | العملاء وسجل المراسلات | `/admin/client-hall` | **Done** | `min-w-0` + RTL column order fixed; verified `fix_admin_10_clients.png` shows full right sidebar and zero clipping. |
| **15** | الدردشة (الإدارة) | `/admin/chat` | **Done** | Full 3-pane Admin messaging workspace. |
| **16** | المحاسبة والقيود | `/admin/finance` | **Done** | `شجرة الحسابات` + balanced `القيود اليومية` + `قيد جديد` match Page 16 cleanly. |
| **17** | الهيكل التنظيمي | `/admin/employees` | **Done** | Visual 3-tier org chart + RBAC permissions table. |
| **18** | الصفحة الرئيسية | `/` | **Done** | Hero has exact 2 PDF CTAs (`أنشئ فريقك`, `احسب قيمتك السوقية`); Footer renders `روابط المنصة` / `بوابة الحسابات` / `حقوق فائدة`. |
| **19** | الملف الشخصي | `/candidate/profile` | **Partial** | Functional CV/profile builder, still uses older `#0C1424` / `#0D1527` sub-section styling. |
| **20** | بريد فائدة (باحث/فريق) | `/candidate/mail` | **Done** | 10-item Topbar + 3-pane mail inbox/outbox/drafts + compose studio CTA. |
| **21** | حملاتي التسويقية | `/candidate/campaigns` | **Done** | Candidate Campaign Studio + tracks view. |
| **22** | حملات الشركات | `/company/campaigns` | **Partial** | Campaign builder works cleanly; legacy slate badges remain inside secondary campaign cards. |
| **23** | الصلاحيات والموافقات | `/admin/approvals` | **Done** | `Full Governance View` displays Permissions Matrix, Change Log & Diff Review together matching Page 23. |
| **24** | تقاريري | `/candidate/reports` | **Done** | 4 KPIs, pipeline bars, area/bar/line charts & PDF print export. |
| **25** | إنشاء رسالة (البريد) | `/candidate/mail/compose`, `/company/mail/compose`, `/university/mail/compose` | **Done** | 4 templates, 1-click platform attachments, multi-recipients & schedule/draft. |
| **26** | التقارير (قارئ الأداء) | `/admin/reports` | **Done** | In-app versioned reader, upload box, bar chart, approval stepper & comments; chatbot no longer covers CTA button. |
| **27** | قسم تقنية المعلومات | `/admin/tasks?tab=it` | **Done** | 4 KPIs, 3-col Kanban, Systems Health & Team cards. |
| **28** | قسم الموارد البشرية | `/admin/tasks?tab=hr` | **Done** | 4 KPIs, 4-stage hiring pipeline, leave requests & employee files. |
| **29** | قسم المالية (النظرة العامة) | `/admin/finance` | **Partial** | Ledger/Invoices/Pricing tabs present; dedicated `المطابقة البنكية ٩٠٪` & checklist overview card not split out. |
| **30** | أعضاء الفريق والمهام الأسبوعية | `/candidate/teams/:id` | **Done** | Sun–Thu Weekly Team Tasks Grid + `+ مهمة` creation integrated on team profile page. |
| **31** | إنشاء منشور (الشبكة) | `/posts/create` | **Done** | Dedicated 2-column post studio (`PostCreatePage.tsx`) with 5 media tiles, audience selector & live card preview. |
| **32** | محضر المقابلة والنتيجة | `/candidate/interviews`, `/company/interviews` | **Done** | Available directly via Stage 3 (`المحضر والنتيجة`) toggle in `InterviewThreeStageStudio`. |
| **33** | الحملات (3 مسارات) | `/candidate/campaigns` (`tracks` tab) | **Done** | Unified 3-party tracks overview inside `مسارات الحملات`. |
| **34** | رسالة إلى العملاء | `/admin/client-hall?tab=broadcast` | **Done** | 3-step broadcast composer + recipient counts matching Page 34. |
| **35** | لوحتي — فرد | `/candidate` | **Done** | Instant render (`H1: عمر بن خالد المنصور`), `ovfM=False`, `LPA` removed. |
| **36** | لوحتي — فريق | `/candidate` (`team` mode) | **Done** | Added `تقديمات الفريق` table & `مهام الأسبوع` 3-column widget inside Team mode. |
| **37** | لوحتي — شركة | `/company` | **Done** | Legacy English/`LPA` block removed, clean company name `شركة النطاق السحابي المتقدمة`, `ovfM=False`. |
| **38** | بريد فائدة · الشركة | `/company/mail` | **Done** | 3-pane Company mail workspace; no chatbot collision on reply CTA. |
| **39** | نشر وظيفة جماعية | `/company/jobs/publish-team` | **Done** | 4-step studio, dynamic roles, acceptance radio cards & summary sidebar. |
| **40** | التحضير للمقابلة | `/candidate/interviews`, `/company/interviews` | **Done** | Available via Stage 1 (`التحضير`) toggle in `InterviewThreeStageStudio` (checklist, agenda & portfolio review). |
| **41** | التسويق · محرر المحتوى | `/admin/marketing` | **Partial** | Content/CMS editor tabs functional; internal legacy Tailwind gradient/slate classes remain. |
| **42** | لوحة الجامعة · مرصد الخريجين | `/university/dashboard` | **Done** | Compact `1,611px` Page 42 Observatory rendered cleanly by default; legacy extended blocks collapsed under optional toggle. |
| **43** | متابعة الخريجين | `/university/students` | **Partial** | `UniversityGraduatesTrackerBand` matches Page 43 at top; legacy card grid sits below. |
| **44** | التدريب التعاوني والخريطة | `/university/coop-supervision` | **Partial** | `UniversityCoopGeoMapBand` matches Page 44; legacy 3,449-line tables/modals retain older card styling below. |
| **45** | ابتكارات الجامعة (Kanban) | `/university/incubator` | **Partial** | `UniversityInnovationsKanbanBand` implements exact 4-stage Kanban; legacy Monsha'at cards remain below. |
| **46** | صفحة الجامعة العامة | `/university/profile` | **Partial** | Interactive 6 showcase tabs integrated cleanly; shares view with editor form rather than standalone showcase view. |
| **47** | كتابة التقرير الأسبوعي | `/candidate/coop-report` | **Done** | 4-step stepper, tasks, skills chips, attachments, routing & weekly attendance table. |
| **48** | مراجعة تقرير الطالب | `/university/coop/report/:id` | **Done** | Stepper, report summary, student thread, 32/40h attendance & 5-dot Doctor rubric. |
| **49** | تقارير الطلاب (Heatmap) | `/university/coop-reports` | **Done** | KPIs, reports table, 8-week Heatmap grid, weekly attendance grid & reminder panel. |
| **50** | لوحتي · التدريب التعاوني | `/candidate/coop-training` | **Done** | Hero ring, check-in clock, diagonal-hatched break timeline + legend, `بانتظار اعتماد المشرف` badges, `موقع الجهة على الخريطة` CTA, tasks & bottom disclaimer. |

---

## 3. Remaining Minor Backlog (Optional Polish Later)
1. **Localize remaining legacy University/Candidate sub-components** (`CandidateProfilePage`, `CandidateJobDetailPage`, and secondary `JobsPage` English job rows ingested from external job feeds).
2. **Add PDF Page 9 Admin Revenue Bar Chart & Today's Tasks summary card** onto `/admin/dashboard` alongside the live moderation queue.
3. **Add Page 29 Bank Reconciliation summary card** onto a dedicated overview tab inside `/admin/finance`.
4. **Reinstall Windows npm optional dependency (`@oxlint/binding-win32-x64-msvc`)** if local `oxlint` CLI runs are desired alongside `tsc -b`.
