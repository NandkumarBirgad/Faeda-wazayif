/**
 * App.tsx — Root router for Faeda Jobs
 *
 * Route structure:
 *   PUBLIC  (/*)          → PublicLayout (Navbar + Footer)
 *   AUTH    (/auth/*)     → Standalone pages (no layout)
 *   CANDIDATE (/candidate/*) → AuthGuard → RoleGuard → CandidateLayout
 *   COMPANY  (/company/*)    → AuthGuard → RoleGuard → CompanyLayout
 *   ADMIN    (/admin/*)      → AuthGuard → RoleGuard → AdminLayout
 *
 * Old /login and /register paths redirect to /auth/login and /auth/register
 * for backward compatibility during the transition period.
 */
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom"
import { ROUTES } from "./config/routes"

// Layouts
import { PublicLayout } from "./layouts/MainLayout"
import { AdaptivePortalLayout } from "./layouts/AdaptivePortalLayout"
import { CandidateLayout } from "./features/candidate/layouts/CandidateLayout"
import { CandidateDashboardPage } from "./features/candidate/pages/CandidateDashboardPage"
import { CandidateMarketValuePage } from "./features/candidate/pages/CandidateMarketValuePage"
import { CandidateProfilePage } from "./features/candidate/pages/CandidateProfilePage"
import { CandidateJobsPage } from "./features/candidate/pages/CandidateJobsPage"
import { CandidateJobDetailPage } from "./features/candidate/pages/CandidateJobDetailPage"
import { CandidateApplicationsPage } from "./features/candidate/pages/CandidateApplicationsPage"
import { CandidateInterviewsPage } from "./features/candidate/pages/CandidateInterviewsPage"
import { CandidateApplicationDetailPage } from "./features/candidate/pages/CandidateApplicationDetailPage"
import { CandidateSavedJobsPage } from "./features/candidate/pages/CandidateSavedJobsPage"
import { CandidateTeamsPage } from "./features/candidate/pages/CandidateTeamsPage"
import { CandidateTeamDetailPage } from "./features/candidate/pages/CandidateTeamDetailPage"
import { TeamCreateStudioPage } from "./features/candidate/pages/TeamCreateStudioPage"
import { CandidateExperiencePage } from "./features/candidate/pages/CandidateExperiencePage"
import { SelectTeamMembersPage } from "./features/candidate/pages/SelectTeamMembersPage"
import { TeamStructureViewPage } from "./features/company/pages/TeamStructureViewPage"
import { TalentProfileViewPage } from "./features/company/pages/TalentProfileViewPage"
import { PlansPaymentPage } from "./features/public/pages/PlansPaymentPage"
import { EcosystemShopPage } from "./features/public/pages/EcosystemShopPage"
import { UniversitiesDirectoryPage } from "./features/public/pages/UniversitiesDirectoryPage"
import { UniversityCoopCoordinatorPage } from "./features/university/pages/UniversityCoopCoordinatorPage"
import { UniversityStudentEvaluationPage } from "./features/university/pages/UniversityStudentEvaluationPage"
import { UniversityCollegePage } from "./features/university/pages/UniversityCollegePage"
import { UniversityStructurePage } from "./features/university/pages/UniversityStructurePage"
import { UniversityRegisterPage } from "./features/university/pages/UniversityRegisterPage"
import { UniversityLoginPage } from "./features/university/pages/UniversityLoginPage"
import { UniversityAccessPage } from "./features/university/pages/UniversityAccessPage"
import { UniversityDepartmentHeadPage } from "./features/university/pages/UniversityDepartmentHeadPage"
import { UniversityKpisPage } from "./features/university/pages/UniversityKpisPage"
import { CandidateReportsPage } from "./features/candidate/pages/CandidateReportsPage"
import { CandidateCoopDashboardPage } from "./features/candidate/pages/CandidateCoopDashboardPage"
import { CandidateCoopReportWriterPage } from "./features/candidate/pages/CandidateCoopReportWriterPage"
import { CandidateSettingsPage } from "./features/candidate/pages/CandidateSettingsPage"
import { CandidateCampaignsPage } from "./features/candidate/pages/CandidateCampaignsPage"
import { CompanyLayout } from "./features/company/layouts/CompanyLayout"
import { CompanyDashboardPage } from "./features/company/pages/CompanyDashboardPage"
import { CompanyProfilePage } from "./features/company/pages/CompanyProfilePage"
import { CompanyJobsPage } from "./features/company/pages/CompanyJobsPage"
import { CompanyPublishTeamJobPage } from "./features/company/pages/CompanyPublishTeamJobPage"
import { CompanyApplicationsPage } from "./features/company/pages/CompanyApplicationsPage"
import { CompanyTalentPage } from "./features/company/pages/CompanyTalentPage"
import { CompanyTeamsPage } from "./features/company/pages/CompanyTeamsPage"
import { CompanyCampaignsPage } from "./features/company/pages/CompanyCampaignsPage"
import { CompanyCampaignDetailPage } from "./features/company/pages/CompanyCampaignDetailPage"
import { CompanySettingsPage } from "./features/company/pages/CompanySettingsPage"
import { CompanyBillingPage } from "./features/company/pages/CompanyBillingPage"
import { UniversityLayout } from "./features/university/layouts/UniversityLayout"
import { UniversityDashboardPage } from "./features/university/pages/UniversityDashboardPage"
import { UniversityProfilePage } from "./features/university/pages/UniversityProfilePage"
import { UniversityStudentsPage } from "./features/university/pages/UniversityStudentsPage"
import { UniversityStudentDetailPage } from "./features/university/pages/UniversityStudentDetailPage"
import { UniversityVerificationsPage } from "./features/university/pages/UniversityVerificationsPage"
import { UniversityDepartmentsPage } from "./features/university/pages/UniversityDepartmentsPage"
import { UniversityOpportunitiesPage } from "./features/university/pages/UniversityOpportunitiesPage"
import { UniversityCampaignsPage } from "./features/university/pages/UniversityCampaignsPage"
import { UniversityIncubatorPage } from "./features/university/pages/UniversityIncubatorPage"
import { UniversityCoopSupervisionPage } from "./features/university/pages/UniversityCoopSupervisionPage"
import { UniversityCoopReportsHubPage } from "./features/university/pages/UniversityCoopReportsHubPage"
import { UniversityStudentReportReviewPage } from "./features/university/pages/UniversityStudentReportReviewPage"
import { UniversityAcademicUpdatesPage } from "./features/university/pages/UniversityAcademicUpdatesPage"
import { UniversitySettingsPage } from "./features/university/pages/UniversitySettingsPage"
import { ChatPage } from "./features/chat/pages/ChatPage"
import { UserMailPage } from "./features/chat/pages/UserMailPage"
import { MailComposePage } from "./features/chat/pages/MailComposePage"
import { AdminLayout } from "./features/admin/layouts/AdminLayout"
import { AdminDashboardPage } from "./features/admin/pages/AdminDashboardPage"
import { AdminUsersPage } from "./features/admin/pages/AdminUsersPage"
import { AdminJobsPage } from "./features/admin/pages/AdminJobsPage"
import { AdminAuditLogsPage } from "./features/admin/pages/AdminAuditLogsPage"
import { AdminReportsPage } from "./features/admin/pages/AdminReportsPage"
import { AdminCategoriesPage } from "./features/admin/pages/AdminCategoriesPage"
import { AdminSettingsPage } from "./features/admin/pages/AdminSettingsPage"
import { MarketTrendsPage } from "./features/market-insights/pages/MarketTrendsPage"
import { AdminMarketDataPage } from "./features/market-insights/pages/AdminMarketDataPage"
import { AdminHiredCandidatesPage } from "./features/admin/pages/AdminHiredCandidatesPage"
import { AdminCompaniesPage } from "./features/admin/pages/AdminCompaniesPage"
import { AdminFinancePage } from "./features/admin/pages/AdminFinancePage"
import { AdminMarketingPage } from "./features/admin/pages/AdminMarketingPage"
import { AdminContentEditorPage } from "./features/admin/pages/AdminContentEditorPage"
import { AdminApprovalsPage } from "./features/admin/pages/AdminApprovalsPage"
import { AdminCardsPage } from "./features/admin/pages/AdminCardsPage"
import { AdminClientHallPage } from "./features/admin/pages/AdminClientHallPage"
import { AdminMessageToClientsPage } from "./features/admin/pages/AdminMessageToClientsPage"
import { AdminScientificResearchPage } from "./features/admin/pages/AdminScientificResearchPage"
import { AdminTasksPage } from "./features/admin/pages/AdminTasksPage"
import { AdminItDepartmentPage } from "./features/admin/pages/AdminItDepartmentPage"
import { AdminEmployeesPage } from "./features/admin/pages/AdminEmployeesPage"
import { AdminConnectedSitesPage } from "./features/admin/pages/AdminConnectedSitesPage"
import { AdminProductsPage } from "./features/admin/pages/AdminProductsPage"
import { AdminInterviewsPage } from "./features/admin/pages/AdminInterviewsPage"
import { AdminMailPage } from "./features/admin/pages/AdminMailPage"
import { PageTimeTracker } from "./shared/components/PageTimeTracker"

// Guards
import { AuthGuard } from "./shared/components/guards/AuthGuard"
import { RoleGuard } from "./shared/components/guards/RoleGuard"
import { AiChatbotWidget } from "./features/ai-chat/components/AiChatbotWidget"

// Public pages
import { Home } from "./features/public/pages/Home"
import { JobsPage } from "./features/public/pages/JobsPage"
import { JobDetailPage } from "./features/public/pages/JobDetailPage"
import { CompaniesPage } from "./features/public/pages/CompaniesPage"
import { CompanyDetailPage } from "./features/public/pages/CompanyDetailPage"
import { TeamsPage } from "./features/public/pages/TeamsPage"
import { TeamDetailPage } from "./features/public/pages/TeamDetailPage"
import { AboutPage } from "./features/public/pages/AboutPage"
import { ContactPage } from "./features/public/pages/ContactPage"
import { CandidatePortfolioPage } from "./features/public/pages/CandidatePortfolioPage"
import { PostsPage } from "./features/public/pages/PostsPage"
import { PostCreatePage } from "./features/public/pages/PostCreatePage"
import { PostDetailPage } from "./features/public/pages/PostDetailPage"
import { UniversitiesPage } from "./features/public/pages/UniversitiesPage"
import { UniversityDetailPage } from "./features/public/pages/UniversityDetailPage"
import { CardRedirectPage } from "./features/public/pages/CardRedirectPage"
import { StandRedirectPage } from "./features/public/pages/StandRedirectPage"
import { CandidateVideoInterviewPage } from "./features/video-interview/pages/CandidateVideoInterviewPage"
import { OnSiteMeetingRoomPage } from "./features/interviews/pages/OnSiteMeetingRoomPage"
import { StandardizedInterviewHub } from "./features/interviews/components/StandardizedInterviewHub"
import { InterviewReportPage } from "./features/interviews/pages/InterviewReportPage"
import { SeeratCardPublicPage } from "./features/smart-card/pages/SeeratCardPublicPage"
import { CandidateMyCardPage } from "./features/smart-card/pages/CandidateMyCardPage"
import { SeeratAttachCvPage } from "./features/smart-card/pages/SeeratAttachCvPage"
import { CompanyStandPage } from "./features/smart-card/pages/CompanyStandPage"
import { StandScreenKioskPage } from "./features/smart-card/pages/StandScreenKioskPage"
import { StudentInnovationPage } from "./features/university/pages/StudentInnovationPage"
import { FacultyResearchPage } from "./features/university/pages/FacultyResearchPage"
import { ViceDeanPage } from "./features/university/pages/ViceDeanPage"
import { UniversityOutputsPage } from "./features/university/pages/UniversityOutputsPage"
import { OrgChartPage } from "./features/company/pages/OrgChartPage"
import { SwitchAccountsPage } from "./features/account/pages/SwitchAccountsPage"
import { AccountControlPanelPage } from "./features/account/pages/AccountControlPanelPage"
import { VerificationCenterPage } from "./features/account/pages/VerificationCenterPage"
import { LanguageRegionPage } from "./features/account/pages/LanguageRegionPage"
import { GlobalJobsPage } from "./features/public/pages/GlobalJobsPage"
import { GlobalUniversitiesPage } from "./features/public/pages/GlobalUniversitiesPage"

// Auth pages
import { Login } from "./features/auth/pages/Login"
import { Register } from "./features/auth/pages/Register"
import { ForgotPassword } from "./features/auth/pages/ForgotPassword"
import { ResetPassword } from "./features/auth/pages/ResetPassword"

import { useEffect } from "react"
import { useAuthStore } from "./store/auth.store"
import { useLanguageStore } from "./store/language.store"

function App() {
  const checkSession = useAuthStore((state) => state.checkSession)
  const language = useLanguageStore((state) => state.language)

  useEffect(() => {
    checkSession()
  }, [checkSession])

  useEffect(() => {
    const stored = localStorage.getItem("faeda_font")
    const savedFont = stored || "ibm"
    if (!stored) {
      localStorage.setItem("faeda_font", "ibm")
    }
    document.body.setAttribute("data-font", savedFont)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr"
  }, [language])

  return (
    <Router>
      <PageTimeTracker />
      <Routes>

        {/* ── Public Routes (with Navbar + Footer) ──────────── */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:id" element={<CompanyDetailPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="portfolio/:username" element={<CandidatePortfolioPage />} />
          <Route path="universities" element={<UniversitiesPage />} />
          <Route path="universities-directory" element={<UniversitiesDirectoryPage />} />
          <Route path="plans" element={<PlansPaymentPage />} />
          <Route path="shop" element={<EcosystemShopPage />} />
          <Route path="universities/:id" element={<UniversityDetailPage />} />
          <Route path="posts/:id" element={<PostDetailPage />} />
          <Route path="market-trends" element={<MarketTrendsPage />} />
          <Route path="card/:cardId" element={<CardRedirectPage />} />
          <Route path="c/:cardId" element={<CardRedirectPage />} />
          <Route path="stand/:standId" element={<StandRedirectPage />} />
          <Route path="s/:standId" element={<StandRedirectPage />} />
          <Route path="global-jobs" element={<GlobalJobsPage />} />
          <Route path="global-universities" element={<GlobalUniversitiesPage />} />
        </Route>

        {/* ── Protected Shared Routes (require login) ───────── */}
        <Route element={<AuthGuard />}>
          <Route path="/" element={<PublicLayout />}>
            <Route path="posts/create" element={<PostCreatePage />} />
          </Route>
          <Route element={<AdaptivePortalLayout />}>
            <Route path="/switch-accounts" element={<SwitchAccountsPage />} />
            <Route path="/account-control" element={<AccountControlPanelPage />} />
            <Route path="/verification" element={<VerificationCenterPage />} />
          </Route>
        </Route>

        {/* ── Cross-Portal Routes with Adaptive Sidebar when signed in ─── */}
        <Route element={<AdaptivePortalLayout />}>
          <Route path="/language-region" element={<LanguageRegionPage />} />
          <Route path="/teams/:id" element={<TeamDetailPage />} />
          <Route path="/posts" element={<PostsPage />} />
          <Route path="/video-interview" element={<CandidateVideoInterviewPage />} />
          <Route path="/candidate/video-interview" element={<CandidateVideoInterviewPage />} />
          <Route path="/interviews/:id/report" element={<InterviewReportPage />} />
          <Route path="/org-chart" element={<OrgChartPage />} />
        </Route>

        {/* ── On-Site Independent Meeting Room (/meeting/*) ─── */}
        <Route path="/meeting" element={<OnSiteMeetingRoomPage />} />
        <Route path="/meeting/:roomId" element={<OnSiteMeetingRoomPage />} />

        {/* ── Smart Card & Stand Standalone Pages (#24, #26, #28) ─ */}
        <Route path="/seerat/card/:crn" element={<SeeratCardPublicPage />} />
        <Route path="/seerat/attach-cv" element={<SeeratAttachCvPage />} />
        <Route path="/stand-screen" element={<StandScreenKioskPage />} />
        <Route path="/stand-screen/:standId" element={<StandScreenKioskPage />} />

        {/* ── Auth Routes (standalone — no Navbar/Footer) ───── */}
        <Route path={ROUTES.AUTH.LOGIN} element={<Login />} />
        <Route path={ROUTES.AUTH.REGISTER} element={<Register />} />
        <Route path="/register/university" element={<UniversityRegisterPage />} />
        <Route path="/login/university" element={<UniversityLoginPage />} />
        <Route path={ROUTES.AUTH.FORGOT_PASSWORD} element={<ForgotPassword />} />
        <Route path={ROUTES.AUTH.RESET_PASSWORD} element={<ResetPassword />} />

        {/* Redirect old paths to new /auth/* paths */}
        <Route path="/login" element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
        <Route path="/register" element={<Navigate to={ROUTES.AUTH.REGISTER} replace />} />

        {/* ── Candidate Routes (/candidate/*) ───────────────── */}
        <Route element={<AuthGuard />}>
          <Route element={<RoleGuard allowedRoles={["candidate"]} />}>
            <Route path="/candidate" element={<CandidateLayout />}>
              <Route index element={<CandidateDashboardPage />} />
              <Route path="dashboard" element={<CandidateDashboardPage />} />
              <Route path="market-value" element={<CandidateMarketValuePage />} />
              <Route path="profile" element={<CandidateProfilePage />} />
              <Route path="cv" element={<CandidateProfilePage />} />
              <Route path="opportunities" element={<CandidateJobsPage />} />
              <Route path="jobs" element={<CandidateJobsPage />} />
              <Route path="jobs/:id" element={<CandidateJobDetailPage />} />
              <Route path="applications" element={<CandidateApplicationsPage />} />
              <Route path="applications/:id" element={<CandidateApplicationDetailPage />} />
              <Route path="interviews" element={<CandidateInterviewsPage />} />
              <Route path="interviews/:id/report" element={<InterviewReportPage />} />
              <Route path="saved-jobs" element={<CandidateSavedJobsPage />} />
              <Route path="teams" element={<CandidateTeamsPage />} />
              <Route path="teams/create" element={<TeamCreateStudioPage />} />
              <Route path="teams/select-members" element={<SelectTeamMembersPage />} />
              <Route path="experience" element={<CandidateExperiencePage />} />
              <Route path="my-card" element={<CandidateMyCardPage />} />
              <Route path="innovation" element={<StudentInnovationPage />} />
              <Route path="switch-accounts" element={<SwitchAccountsPage />} />
              <Route path="account" element={<AccountControlPanelPage />} />
              <Route path="verification" element={<VerificationCenterPage />} />
              <Route path="teams/:id" element={<CandidateTeamDetailPage />} />
              <Route path="mail" element={<UserMailPage />} />
              <Route path="mail/compose" element={<MailComposePage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="reports" element={<CandidateReportsPage />} />
              <Route path="settings" element={<CandidateSettingsPage />} />
              <Route path="campaigns" element={<CandidateCampaignsPage />} />
              <Route path="coop-training" element={<CandidateCoopDashboardPage />} />
              <Route path="coop" element={<CandidateCoopDashboardPage />} />
              <Route path="coop-report" element={<CandidateCoopReportWriterPage />} />
              <Route path="video-interview" element={<CandidateVideoInterviewPage />} />
              <Route path="*" element={<Navigate to="/candidate" replace />} />
            </Route>
          </Route>
        </Route>

        {/* ── Company Routes (/company/*) ────────────────────── */}
        <Route element={<AuthGuard />}>
          <Route element={<RoleGuard allowedRoles={["company"]} />}>
            <Route path="/company" element={<CompanyLayout />}>
              <Route index element={<CompanyDashboardPage />} />
              <Route path="dashboard" element={<CompanyDashboardPage />} />
              <Route path="profile" element={<CompanyProfilePage />} />
              <Route path="jobs" element={<CompanyJobsPage />} />
              <Route path="jobs/publish-team" element={<CompanyPublishTeamJobPage />} />
              <Route path="applications" element={<CompanyApplicationsPage />} />
              <Route path="campaigns" element={<CompanyCampaignsPage />} />
              <Route path="campaigns/:id" element={<CompanyCampaignDetailPage />} />
              <Route path="talent" element={<CompanyTalentPage />} />
              <Route path="talent/:id" element={<TalentProfileViewPage />} />
              <Route path="teams" element={<CompanyTeamsPage />} />
              <Route path="teams/:id/structure" element={<TeamStructureViewPage />} />
              <Route path="stand" element={<CompanyStandPage />} />
              <Route path="org-chart" element={<OrgChartPage />} />
              <Route path="interviews" element={<div className="py-2"><StandardizedInterviewHub userRole="company" allowScheduling={true} /></div>} />
              <Route path="interviews/:id/report" element={<InterviewReportPage />} />
              <Route path="mail" element={<UserMailPage />} />
              <Route path="mail/compose" element={<MailComposePage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="settings" element={<CompanySettingsPage />} />
              <Route path="billing" element={<CompanyBillingPage />} />
              <Route path="*" element={<Navigate to="/company" replace />} />
            </Route>
          </Route>
        </Route>

        {/* ── University Routes (/university/*) ────────────────── */}
        <Route element={<AuthGuard />}>
          <Route element={<RoleGuard allowedRoles={["university"]} />}>
            <Route path="/university" element={<UniversityLayout />}>
              <Route index element={<UniversityDashboardPage />} />
              <Route path="dashboard" element={<UniversityDashboardPage />} />
              <Route path="profile" element={<UniversityProfilePage />} />
              <Route path="students" element={<UniversityStudentsPage />} />
              <Route path="students/:id" element={<UniversityStudentDetailPage />} />
              <Route path="verifications" element={<UniversityVerificationsPage />} />
              <Route path="departments" element={<UniversityDepartmentsPage />} />
              <Route path="academic-updates" element={<UniversityAcademicUpdatesPage />} />
              <Route path="updates" element={<UniversityAcademicUpdatesPage />} />
              <Route path="opportunities" element={<UniversityOpportunitiesPage />} />
              <Route path="campaigns" element={<UniversityCampaignsPage />} />
              <Route path="incubator" element={<UniversityIncubatorPage />} />
              <Route path="coop-supervision" element={<UniversityCoopSupervisionPage />} />
              <Route path="coop" element={<UniversityCoopSupervisionPage />} />
              <Route path="coop-reports" element={<UniversityCoopReportsHubPage />} />
              <Route path="coop-coordinator" element={<UniversityCoopCoordinatorPage />} />
              <Route path="student-evaluation" element={<UniversityStudentEvaluationPage />} />
              <Route path="college" element={<UniversityCollegePage />} />
              <Route path="structure" element={<UniversityStructurePage />} />
              <Route path="access" element={<UniversityAccessPage />} />
              <Route path="department-head" element={<UniversityDepartmentHeadPage />} />
              <Route path="research" element={<FacultyResearchPage />} />
              <Route path="vice-dean" element={<ViceDeanPage />} />
              <Route path="outputs" element={<UniversityOutputsPage />} />
              <Route path="kpis" element={<UniversityKpisPage />} />
              <Route path="coop/report/:id" element={<UniversityStudentReportReviewPage />} />
              <Route path="mail" element={<UserMailPage />} />
              <Route path="mail/compose" element={<MailComposePage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="settings" element={<UniversitySettingsPage />} />
              <Route path="*" element={<Navigate to="/university" replace />} />
            </Route>
          </Route>
        </Route>

        {/* ── Admin Routes (/admin/*) ────────────────────────── */}
        <Route element={<AuthGuard />}>
          <Route element={<RoleGuard allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="companies" element={<AdminCompaniesPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="audit-logs" element={<AdminAuditLogsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="market-data" element={<AdminMarketDataPage />} />
              <Route path="hired-candidates" element={<AdminHiredCandidatesPage />} />
              <Route path="placements" element={<AdminHiredCandidatesPage />} />
              <Route path="finance" element={<AdminFinancePage />} />
              <Route path="marketing" element={<AdminMarketingPage />} />
              <Route path="content-editor" element={<AdminContentEditorPage />} />
              <Route path="approvals" element={<AdminApprovalsPage />} />
              <Route path="cards" element={<AdminCardsPage />} />
              <Route path="client-hall" element={<AdminClientHallPage />} />
              <Route path="message-to-clients" element={<AdminMessageToClientsPage />} />
              <Route path="scientific-research" element={<AdminScientificResearchPage />} />
              <Route path="tasks" element={<AdminTasksPage />} />
              <Route path="it" element={<AdminItDepartmentPage />} />
              <Route path="departments" element={<AdminTasksPage />} />
              <Route path="employees" element={<AdminEmployeesPage />} />
              <Route path="sites" element={<AdminConnectedSitesPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="interviews" element={<AdminInterviewsPage />} />
              <Route path="interviews/:id/report" element={<InterviewReportPage />} />
              <Route path="mail" element={<AdminMailPage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Route>
        </Route>

        {/* ── 404 Fallback ──────────────────────────────────── */}
        <Route
          path="*"
          element={
            <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
              <p className="text-6xl font-extrabold font-heading text-primary mb-4">404</p>
              <p className="text-xl font-bold text-white mb-2">الصفحة غير موجودة</p>
              <p className="text-muted-foreground text-sm mb-8">
                لم يتم العثور على الصفحة التي تبحث عنها.
              </p>
              <Link
                to={ROUTES.PUBLIC.HOME}
                className="px-6 py-3 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-colors"
              >
                العودة للرئيسية
              </Link>
            </div>
          }
        />

      </Routes>
      <AiChatbotWidget />
    </Router>
  )
}

export default App
