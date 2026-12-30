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
import { lazy, Suspense, useEffect, type ComponentType } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom"
import { ROUTES } from "./config/routes"

// Layouts (kept eager so route transitions never flash navigation chrome)
import { PublicLayout } from "./layouts/MainLayout"
import { AdaptivePortalLayout } from "./layouts/AdaptivePortalLayout"
import { CandidateLayout } from "./features/candidate/layouts/CandidateLayout"
import { CompanyLayout } from "./features/company/layouts/CompanyLayout"
import { UniversityLayout } from "./features/university/layouts/UniversityLayout"
import { AdminLayout } from "./features/admin/layouts/AdminLayout"

// Guards & global chrome
import { PageTimeTracker } from "./shared/components/PageTimeTracker"
import { RouteFallback } from "./shared/components/RouteFallback"
import { AuthGuard } from "./shared/components/guards/AuthGuard"
import { RoleGuard } from "./shared/components/guards/RoleGuard"
import { AiChatbotWidget } from "./features/ai-chat/components/AiChatbotWidget"

// Critical entry pages (kept eager for fast first paint)
import { Home } from "./features/public/pages/Home"
import { Login } from "./features/auth/pages/Login"

// Stores
import { useAuthStore } from "./store/auth.store"
import { useLanguageStore } from "./store/language.store"

function lazyNamed<
  TModule extends Record<string, unknown>,
  TKey extends keyof TModule,
>(loader: () => Promise<TModule>, exportName: TKey) {
  type Props = TModule[TKey] extends ComponentType<infer P> ? P : never
  return lazy(() =>
    loader().then((mod) => ({
      default: mod[exportName] as ComponentType<Props>,
    }))
  )
}

// ── Lazy Public & Auth Pages ──────────────────────────────
const Register = lazyNamed(() => import("./features/auth/pages/Register"), "Register")
const ForgotPassword = lazyNamed(() => import("./features/auth/pages/ForgotPassword"), "ForgotPassword")
const ResetPassword = lazyNamed(() => import("./features/auth/pages/ResetPassword"), "ResetPassword")
const JobsPage = lazyNamed(() => import("./features/public/pages/JobsPage"), "JobsPage")
const JobDetailPage = lazyNamed(() => import("./features/public/pages/JobDetailPage"), "JobDetailPage")
const CompaniesPage = lazyNamed(() => import("./features/public/pages/CompaniesPage"), "CompaniesPage")
const CompanyDetailPage = lazyNamed(() => import("./features/public/pages/CompanyDetailPage"), "CompanyDetailPage")
const TeamsPage = lazyNamed(() => import("./features/public/pages/TeamsPage"), "TeamsPage")
const TeamDetailPage = lazyNamed(() => import("./features/public/pages/TeamDetailPage"), "TeamDetailPage")
const AboutPage = lazyNamed(() => import("./features/public/pages/AboutPage"), "AboutPage")
const ContactPage = lazyNamed(() => import("./features/public/pages/ContactPage"), "ContactPage")
const CandidatePortfolioPage = lazyNamed(() => import("./features/public/pages/CandidatePortfolioPage"), "CandidatePortfolioPage")
const PostsPage = lazyNamed(() => import("./features/public/pages/PostsPage"), "PostsPage")
const PostCreatePage = lazyNamed(() => import("./features/public/pages/PostCreatePage"), "PostCreatePage")
const PostDetailPage = lazyNamed(() => import("./features/public/pages/PostDetailPage"), "PostDetailPage")
const UniversitiesPage = lazyNamed(() => import("./features/public/pages/UniversitiesPage"), "UniversitiesPage")
const UniversitiesDirectoryPage = lazyNamed(() => import("./features/public/pages/UniversitiesDirectoryPage"), "UniversitiesDirectoryPage")
const UniversityDetailPage = lazyNamed(() => import("./features/public/pages/UniversityDetailPage"), "UniversityDetailPage")
const PlansPaymentPage = lazyNamed(() => import("./features/public/pages/PlansPaymentPage"), "PlansPaymentPage")
const EcosystemShopPage = lazyNamed(() => import("./features/public/pages/EcosystemShopPage"), "EcosystemShopPage")
const MarketTrendsPage = lazyNamed(() => import("./features/market-insights/pages/MarketTrendsPage"), "MarketTrendsPage")
const CardRedirectPage = lazyNamed(() => import("./features/public/pages/CardRedirectPage"), "CardRedirectPage")
const StandRedirectPage = lazyNamed(() => import("./features/public/pages/StandRedirectPage"), "StandRedirectPage")
const GlobalJobsPage = lazyNamed(() => import("./features/public/pages/GlobalJobsPage"), "GlobalJobsPage")
const GlobalUniversitiesPage = lazyNamed(() => import("./features/public/pages/GlobalUniversitiesPage"), "GlobalUniversitiesPage")

// ── Lazy Shared Cross-Portal Pages ────────────────────────
const ChatPage = lazyNamed(() => import("./features/chat/pages/ChatPage"), "ChatPage")
const UserMailPage = lazyNamed(() => import("./features/chat/pages/UserMailPage"), "UserMailPage")
const MailComposePage = lazyNamed(() => import("./features/chat/pages/MailComposePage"), "MailComposePage")
const CandidateVideoInterviewPage = lazyNamed(() => import("./features/video-interview/pages/CandidateVideoInterviewPage"), "CandidateVideoInterviewPage")
const OnSiteMeetingRoomPage = lazyNamed(() => import("./features/interviews/pages/OnSiteMeetingRoomPage"), "OnSiteMeetingRoomPage")
const StandardizedInterviewHub = lazyNamed(() => import("./features/interviews/components/StandardizedInterviewHub"), "StandardizedInterviewHub")
const InterviewReportPage = lazyNamed(() => import("./features/interviews/pages/InterviewReportPage"), "InterviewReportPage")
const SeeratCardPublicPage = lazyNamed(() => import("./features/smart-card/pages/SeeratCardPublicPage"), "SeeratCardPublicPage")
const CandidateMyCardPage = lazyNamed(() => import("./features/smart-card/pages/CandidateMyCardPage"), "CandidateMyCardPage")
const SeeratAttachCvPage = lazyNamed(() => import("./features/smart-card/pages/SeeratAttachCvPage"), "SeeratAttachCvPage")
const CompanyStandPage = lazyNamed(() => import("./features/smart-card/pages/CompanyStandPage"), "CompanyStandPage")
const StandScreenKioskPage = lazyNamed(() => import("./features/smart-card/pages/StandScreenKioskPage"), "StandScreenKioskPage")
const OrgChartPage = lazyNamed(() => import("./features/company/pages/OrgChartPage"), "OrgChartPage")
const SwitchAccountsPage = lazyNamed(() => import("./features/account/pages/SwitchAccountsPage"), "SwitchAccountsPage")
const AccountControlPanelPage = lazyNamed(() => import("./features/account/pages/AccountControlPanelPage"), "AccountControlPanelPage")
const VerificationCenterPage = lazyNamed(() => import("./features/account/pages/VerificationCenterPage"), "VerificationCenterPage")
const LanguageRegionPage = lazyNamed(() => import("./features/account/pages/LanguageRegionPage"), "LanguageRegionPage")

// ── Lazy Candidate Pages ──────────────────────────────────
const CandidateDashboardPage = lazyNamed(() => import("./features/candidate/pages/CandidateDashboardPage"), "CandidateDashboardPage")
const CandidateMarketValuePage = lazyNamed(() => import("./features/candidate/pages/CandidateMarketValuePage"), "CandidateMarketValuePage")
const CandidateProfilePage = lazyNamed(() => import("./features/candidate/pages/CandidateProfilePage"), "CandidateProfilePage")
const CandidateJobsPage = lazyNamed(() => import("./features/candidate/pages/CandidateJobsPage"), "CandidateJobsPage")
const CandidateJobDetailPage = lazyNamed(() => import("./features/candidate/pages/CandidateJobDetailPage"), "CandidateJobDetailPage")
const CandidateApplicationsPage = lazyNamed(() => import("./features/candidate/pages/CandidateApplicationsPage"), "CandidateApplicationsPage")
const CandidateInterviewsPage = lazyNamed(() => import("./features/candidate/pages/CandidateInterviewsPage"), "CandidateInterviewsPage")
const CandidateApplicationDetailPage = lazyNamed(() => import("./features/candidate/pages/CandidateApplicationDetailPage"), "CandidateApplicationDetailPage")
const CandidateSavedJobsPage = lazyNamed(() => import("./features/candidate/pages/CandidateSavedJobsPage"), "CandidateSavedJobsPage")
const CandidateTeamsPage = lazyNamed(() => import("./features/candidate/pages/CandidateTeamsPage"), "CandidateTeamsPage")
const CandidateTeamDetailPage = lazyNamed(() => import("./features/candidate/pages/CandidateTeamDetailPage"), "CandidateTeamDetailPage")
const TeamCreateStudioPage = lazyNamed(() => import("./features/candidate/pages/TeamCreateStudioPage"), "TeamCreateStudioPage")
const CandidateExperiencePage = lazyNamed(() => import("./features/candidate/pages/CandidateExperiencePage"), "CandidateExperiencePage")
const SelectTeamMembersPage = lazyNamed(() => import("./features/candidate/pages/SelectTeamMembersPage"), "SelectTeamMembersPage")
const CandidateReportsPage = lazyNamed(() => import("./features/candidate/pages/CandidateReportsPage"), "CandidateReportsPage")
const CandidateCoopDashboardPage = lazyNamed(() => import("./features/candidate/pages/CandidateCoopDashboardPage"), "CandidateCoopDashboardPage")
const CandidateCoopReportWriterPage = lazyNamed(() => import("./features/candidate/pages/CandidateCoopReportWriterPage"), "CandidateCoopReportWriterPage")
const CandidateSettingsPage = lazyNamed(() => import("./features/candidate/pages/CandidateSettingsPage"), "CandidateSettingsPage")
const CandidateCampaignsPage = lazyNamed(() => import("./features/candidate/pages/CandidateCampaignsPage"), "CandidateCampaignsPage")

// ── Lazy Company Pages ────────────────────────────────────
const CompanyDashboardPage = lazyNamed(() => import("./features/company/pages/CompanyDashboardPage"), "CompanyDashboardPage")
const CompanyProfilePage = lazyNamed(() => import("./features/company/pages/CompanyProfilePage"), "CompanyProfilePage")
const CompanyJobsPage = lazyNamed(() => import("./features/company/pages/CompanyJobsPage"), "CompanyJobsPage")
const CompanyPublishTeamJobPage = lazyNamed(() => import("./features/company/pages/CompanyPublishTeamJobPage"), "CompanyPublishTeamJobPage")
const CompanyApplicationsPage = lazyNamed(() => import("./features/company/pages/CompanyApplicationsPage"), "CompanyApplicationsPage")
const CompanyTalentPage = lazyNamed(() => import("./features/company/pages/CompanyTalentPage"), "CompanyTalentPage")
const CompanyTeamsPage = lazyNamed(() => import("./features/company/pages/CompanyTeamsPage"), "CompanyTeamsPage")
const CompanyCampaignsPage = lazyNamed(() => import("./features/company/pages/CompanyCampaignsPage"), "CompanyCampaignsPage")
const CompanyCampaignDetailPage = lazyNamed(() => import("./features/company/pages/CompanyCampaignDetailPage"), "CompanyCampaignDetailPage")
const CompanySettingsPage = lazyNamed(() => import("./features/company/pages/CompanySettingsPage"), "CompanySettingsPage")
const CompanyBillingPage = lazyNamed(() => import("./features/company/pages/CompanyBillingPage"), "CompanyBillingPage")
const TeamStructureViewPage = lazyNamed(() => import("./features/company/pages/TeamStructureViewPage"), "TeamStructureViewPage")
const TalentProfileViewPage = lazyNamed(() => import("./features/company/pages/TalentProfileViewPage"), "TalentProfileViewPage")

// ── Lazy University Pages ─────────────────────────────────
const UniversityDashboardPage = lazyNamed(() => import("./features/university/pages/UniversityDashboardPage"), "UniversityDashboardPage")
const UniversityProfilePage = lazyNamed(() => import("./features/university/pages/UniversityProfilePage"), "UniversityProfilePage")
const UniversityStudentsPage = lazyNamed(() => import("./features/university/pages/UniversityStudentsPage"), "UniversityStudentsPage")
const UniversityStudentDetailPage = lazyNamed(() => import("./features/university/pages/UniversityStudentDetailPage"), "UniversityStudentDetailPage")
const UniversityVerificationsPage = lazyNamed(() => import("./features/university/pages/UniversityVerificationsPage"), "UniversityVerificationsPage")
const UniversityDepartmentsPage = lazyNamed(() => import("./features/university/pages/UniversityDepartmentsPage"), "UniversityDepartmentsPage")
const UniversityOpportunitiesPage = lazyNamed(() => import("./features/university/pages/UniversityOpportunitiesPage"), "UniversityOpportunitiesPage")
const UniversityCampaignsPage = lazyNamed(() => import("./features/university/pages/UniversityCampaignsPage"), "UniversityCampaignsPage")
const UniversityIncubatorPage = lazyNamed(() => import("./features/university/pages/UniversityIncubatorPage"), "UniversityIncubatorPage")
const UniversityCoopSupervisionPage = lazyNamed(() => import("./features/university/pages/UniversityCoopSupervisionPage"), "UniversityCoopSupervisionPage")
const UniversityCoopReportsHubPage = lazyNamed(() => import("./features/university/pages/UniversityCoopReportsHubPage"), "UniversityCoopReportsHubPage")
const UniversityStudentReportReviewPage = lazyNamed(() => import("./features/university/pages/UniversityStudentReportReviewPage"), "UniversityStudentReportReviewPage")
const UniversityAcademicUpdatesPage = lazyNamed(() => import("./features/university/pages/UniversityAcademicUpdatesPage"), "UniversityAcademicUpdatesPage")
const UniversitySettingsPage = lazyNamed(() => import("./features/university/pages/UniversitySettingsPage"), "UniversitySettingsPage")
const UniversityCoopCoordinatorPage = lazyNamed(() => import("./features/university/pages/UniversityCoopCoordinatorPage"), "UniversityCoopCoordinatorPage")
const UniversityStudentEvaluationPage = lazyNamed(() => import("./features/university/pages/UniversityStudentEvaluationPage"), "UniversityStudentEvaluationPage")
const UniversityCollegePage = lazyNamed(() => import("./features/university/pages/UniversityCollegePage"), "UniversityCollegePage")
const UniversityStructurePage = lazyNamed(() => import("./features/university/pages/UniversityStructurePage"), "UniversityStructurePage")
const UniversityRegisterPage = lazyNamed(() => import("./features/university/pages/UniversityRegisterPage"), "UniversityRegisterPage")
const UniversityLoginPage = lazyNamed(() => import("./features/university/pages/UniversityLoginPage"), "UniversityLoginPage")
const UniversityAccessPage = lazyNamed(() => import("./features/university/pages/UniversityAccessPage"), "UniversityAccessPage")
const UniversityDepartmentHeadPage = lazyNamed(() => import("./features/university/pages/UniversityDepartmentHeadPage"), "UniversityDepartmentHeadPage")
const UniversityKpisPage = lazyNamed(() => import("./features/university/pages/UniversityKpisPage"), "UniversityKpisPage")
const StudentInnovationPage = lazyNamed(() => import("./features/university/pages/StudentInnovationPage"), "StudentInnovationPage")
const FacultyResearchPage = lazyNamed(() => import("./features/university/pages/FacultyResearchPage"), "FacultyResearchPage")
const ViceDeanPage = lazyNamed(() => import("./features/university/pages/ViceDeanPage"), "ViceDeanPage")
const UniversityOutputsPage = lazyNamed(() => import("./features/university/pages/UniversityOutputsPage"), "UniversityOutputsPage")

// ── Lazy Admin Pages ──────────────────────────────────────
const AdminDashboardPage = lazyNamed(() => import("./features/admin/pages/AdminDashboardPage"), "AdminDashboardPage")
const AdminUsersPage = lazyNamed(() => import("./features/admin/pages/AdminUsersPage"), "AdminUsersPage")
const AdminJobsPage = lazyNamed(() => import("./features/admin/pages/AdminJobsPage"), "AdminJobsPage")
const AdminAuditLogsPage = lazyNamed(() => import("./features/admin/pages/AdminAuditLogsPage"), "AdminAuditLogsPage")
const AdminReportsPage = lazyNamed(() => import("./features/admin/pages/AdminReportsPage"), "AdminReportsPage")
const AdminCategoriesPage = lazyNamed(() => import("./features/admin/pages/AdminCategoriesPage"), "AdminCategoriesPage")
const AdminSettingsPage = lazyNamed(() => import("./features/admin/pages/AdminSettingsPage"), "AdminSettingsPage")
const AdminMarketDataPage = lazyNamed(() => import("./features/market-insights/pages/AdminMarketDataPage"), "AdminMarketDataPage")
const AdminHiredCandidatesPage = lazyNamed(() => import("./features/admin/pages/AdminHiredCandidatesPage"), "AdminHiredCandidatesPage")
const AdminCompaniesPage = lazyNamed(() => import("./features/admin/pages/AdminCompaniesPage"), "AdminCompaniesPage")
const AdminFinancePage = lazyNamed(() => import("./features/admin/pages/AdminFinancePage"), "AdminFinancePage")
const AdminMarketingPage = lazyNamed(() => import("./features/admin/pages/AdminMarketingPage"), "AdminMarketingPage")
const AdminContentEditorPage = lazyNamed(() => import("./features/admin/pages/AdminContentEditorPage"), "AdminContentEditorPage")
const AdminApprovalsPage = lazyNamed(() => import("./features/admin/pages/AdminApprovalsPage"), "AdminApprovalsPage")
const AdminCardsPage = lazyNamed(() => import("./features/admin/pages/AdminCardsPage"), "AdminCardsPage")
const AdminClientHallPage = lazyNamed(() => import("./features/admin/pages/AdminClientHallPage"), "AdminClientHallPage")
const AdminMessageToClientsPage = lazyNamed(() => import("./features/admin/pages/AdminMessageToClientsPage"), "AdminMessageToClientsPage")
const AdminScientificResearchPage = lazyNamed(() => import("./features/admin/pages/AdminScientificResearchPage"), "AdminScientificResearchPage")
const AdminTasksPage = lazyNamed(() => import("./features/admin/pages/AdminTasksPage"), "AdminTasksPage")
const AdminItDepartmentPage = lazyNamed(() => import("./features/admin/pages/AdminItDepartmentPage"), "AdminItDepartmentPage")
const AdminEmployeesPage = lazyNamed(() => import("./features/admin/pages/AdminEmployeesPage"), "AdminEmployeesPage")
const AdminConnectedSitesPage = lazyNamed(() => import("./features/admin/pages/AdminConnectedSitesPage"), "AdminConnectedSitesPage")
const AdminProductsPage = lazyNamed(() => import("./features/admin/pages/AdminProductsPage"), "AdminProductsPage")
const AdminInterviewsPage = lazyNamed(() => import("./features/admin/pages/AdminInterviewsPage"), "AdminInterviewsPage")
const AdminMailPage = lazyNamed(() => import("./features/admin/pages/AdminMailPage"), "AdminMailPage")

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
      <Suspense fallback={<RouteFallback fullScreen />}>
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
      </Suspense>
      <AiChatbotWidget />
    </Router>
  )
}

export default App
