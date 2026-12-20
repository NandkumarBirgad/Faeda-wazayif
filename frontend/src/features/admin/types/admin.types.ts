/**
 * features/admin/types/admin.types.ts
 *
 * TypeScript types for the Faeda Admin Governance Console.
 */

export interface AdminUserIdentity {
  id: number
  username: string
  email: string
  role: string
  role_label?: string
}

export interface AdminDashboardStats {
  total_users: number
  total_candidates: number
  suspended_candidates: number
  total_companies: number
  verified_companies: number
  pending_companies: number
  total_universities: number
  total_teams: number
  total_jobs: number
  active_jobs: number
  pending_jobs: number
  total_reports: number
  pending_reports: number
  total_subscriptions: number
}

export interface AdminPendingJob {
  id: number
  title: string
  company_id: number
  company_name: string
  company_logo: string | null
  town: string
  job_type: string
  created_at: string | null
}

export interface AdminAuditLog {
  id: number
  admin_name: string
  admin_role?: string | null
  action: string
  action_label: string
  target_type: string | null
  target_type_label: string
  target_id: number | null
  details: Record<string, any>
  ip_address: string | null
  created_at: string | null
}

export interface AdminReport {
  id: number
  reporter_type: string
  reporter_id: number
  reporter_name: string
  target_type: string
  target_id: number
  target_name: string
  reason: string
  reason_label?: string
  description: string | null
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed'
  status_label?: string
  admin_notes?: string | null
  created_at: string | null
}

export interface AdminDashboardData {
  success: boolean
  admin: AdminUserIdentity
  stats: AdminDashboardStats
  pending_jobs: AdminPendingJob[]
  recent_logs: AdminAuditLog[]
  recent_reports: AdminReport[]
}

export interface AdminUser {
  id: number
  type: 'candidate' | 'company' | 'university' | 'admin'
  name: string
  email: string
  mobile?: string | null
  location?: string
  status: 'active' | 'suspended' | 'banned'
  is_verified: boolean
  created_at?: string | null
  avatar?: string | null
  admin_role?: string
  admin_role_label?: string
}

export interface AdminUsersResponse {
  success: boolean
  users: AdminUser[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface AdminJob {
  id: number
  title: string
  company_id: number
  company_name: string
  company_logo?: string | null
  job_type: string
  town: string
  specialization: string
  educational_qualification: string
  skills_years: string
  status: 'approved' | 'pending' | 'rejected' | 'archived' | 'closed'
  is_featured: boolean
  salary_min?: number | null
  salary_max?: number | null
  applicants_count: number
  created_at?: string | null
}

export interface AdminJobsResponse {
  success: boolean
  jobs: AdminJob[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface AdminAuditLogsResponse {
  success: boolean
  logs: AdminAuditLog[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface AdminReportsResponse {
  success: boolean
  reports: AdminReport[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface AdminSettingItem {
  key: string
  label: string
  type: string
  value: string
}

export interface AdminSettingsResponse {
  success: boolean
  settings: Record<string, AdminSettingItem>
}

export interface AdminTicket {
  id: number
  email: string
  subject: string
  description: string
  status: 'open' | 'closed'
  admin_reply?: string | null
  created_at: string | null
}

export interface AdminTicketsResponse {
  success: boolean
  tickets: AdminTicket[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export interface AdminCategoryItem {
  id: number
  name_ar: string
  name_en: string
  icon?: string | null
  is_active: boolean
  sort_order?: number
}

export interface AdminFilterItem {
  id: number
  name_ar: string
  name_en?: string | null
  is_active: boolean
}

export interface AdminCategoriesResponse {
  success: boolean
  categories: AdminCategoryItem[]
  cities: AdminFilterItem[]
  job_types: AdminFilterItem[]
}

export interface AdminHiredCandidate {
  id: string
  candidateName: string
  candidateEmail: string
  candidateAvatar?: string
  studentIdNumber?: string
  university: string
  major: string
  degreeLevel: string
  hiredJobTitle: string
  companyName: string
  companyIndustry: string
  salaryMonthly: number
  currency: string
  salaryPackageAnnual: number
  city: string
  country: string
  countryCode: string
  employmentType: string
  hiredDate: string
  verificationStatus: "verified" | "under_review" | "certified"
  supervisorName?: string
  hrContact?: string
  saudiNational: boolean
  basicSalary: number
  housingAllowance: number
  transportAllowance: number
  benefits: string[]
}

export interface AdminHiredCandidatesResponse {
  success: boolean
  items: AdminHiredCandidate[]
  total: number
  page?: number
  per_page?: number
  stats?: {
    totalHired: number
    avgSalary: number
    topCity: string
    topMajor: string
    saudizationRate: number
  }
  data_status?: string
}

export interface AdminCompany {
  id: number
  name: string
  company_english_name: string
  company_arabic_name?: string
  email?: string
  mobile?: string
  hr_name?: string
  hr_email?: string
  hr_mobile?: string
  location?: string
  company_field?: string
  company_size?: string
  company_type?: string
  commercial_register?: string
  company_website?: string
  about_arabic?: string
  status: "active" | "suspended" | "banned"
  is_verified: boolean
  verified_at?: string | null
  created_at?: string | null
  logo?: string | null
  jobs_count: number
}

export interface AdminCompaniesResponse {
  success: boolean
  companies: AdminCompany[]
  total: number
  page: number
  per_page: number
  total_pages: number
  stats?: {
    total_companies: number
    verified_companies: number
    pending_companies: number
    total_jobs: number
  }
}

export interface ClientHallAnalytics {
  success: boolean
  registrations: {
    total_registered: number
    candidates_count: number
    companies_count: number
    verified_companies_count: number
    universities_count: number
    teams_count: number
    weekly_growth_rate: string
    new_this_week: number
    recent?: Array<{
      id: string
      name: string
      email: string
      type: string
      city: string
      created_at: string
    }>
    by_country?: Array<{
      code: string
      country_en: string
      country_ar: string
      region: string
      currency: string
      candidates: number
      companies: number
      total: number
    }>
  }
  logins: {
    today_logins: number
    total_logins?: number
    weekly_active_clients: number
    active_sessions_now: number
    returning_users_count?: number
    returning_users?: Array<{
      email: string
      name: string
      user_type: string
      login_count: number
      last_login: string
    }>
    recent_logins?: Array<{
      id: number
      user_type: string
      user_id: number | null
      user_name: string
      user_email: string
      ip_address?: string
      logged_in_at: string | null
      logged_in_str: string
    }>
    peak_hours: Array<{
      label: string
      percentage: number
      volume: number
    }>
  }
  campaigns: {
    total_campaigns: number
    active_campaigns: number
    companies_running_campaigns: number
    total_impressions: number
    total_clicks: number
    average_ctr: string
  }
  dwell_time: {
    avg_session_duration_minutes: number
    avg_session_duration_formatted: string
    weekly_avg_session_formatted?: string
    monthly_avg_session_formatted?: string
    avg_time_on_page_minutes: number
    avg_time_on_page_formatted: string
    bounce_rate_percentage: number
    retention_rate_percentage: number
    recent_sessions?: Array<{
      session_id: string
      user_name: string
      user_type: string
      pages_count: number
      duration_seconds: number
      duration_formatted: string
      started_at: string
    }>
  }
  pages: {
    total_indexed_pages: number
    total_pageviews: number
    popular_pages: Array<{
      path: string
      title: string
      views: number
      total_time?: string
      avg_time: string
      avg_seconds?: number
      share: number
      reason_en?: string
      reason_ar?: string
    }>
    highest_stay_page?: {
      path: string
      title: string
      views: number
      avg_time: string
      reason_en?: string
      reason_ar?: string
    } | null
    lowest_stay_page?: {
      path: string
      title: string
      views: number
      avg_time: string
      reason_en?: string
      reason_ar?: string
    } | null
  }
  subscriptions_retention?: {
    total_subscribers: number
    returning_subscribers_count: number
    subscribers: Array<{
      subscriber_key: string
      subscriber_name: string
      email: string
      subscriber_type: string
      subscription_plan: string
      billing_cycle: string
      currency: string
      total_paid: number
      payments_count: number
      login_return_count: number
      returned_again: boolean
      last_paid_at: string
    }>
  }
  goals_and_kpis?: Array<{
    id: string
    title_en: string
    title_ar: string
    current: number
    target: number
    unit: string
    progress_pct: number
  }>
}

export interface ScientificResearchItem {
  id: number
  title: string
  abstract: string
  field: string
  authorName: string
  authorRole: string
  affiliation: string
  authorAvatar?: string
  publicationDate: string | null
  doiOrUrl?: string
  pdfUrl?: string
  status: 'published' | 'under_review' | 'draft'
  citationsCount: number
  downloadsCount: number
  keywords: string[]
  createdAt?: string | null
}

export interface DepartmentItem {
  id: number
  slug: string
  nameEn: string
  nameAr: string
  presetTasks: string[]
  employeeCount?: number
  employees?: string[]
  taskCount?: number
  completedCount?: number
  sortOrder?: number
}

export interface EmployeeTaskItem {
  id: number
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'review' | 'completed'
  priority: 'urgent' | 'high' | 'normal' | 'low'
  assignedToName: string
  assignedToRole?: string
  assignedToAvatar?: string
  department: string
  dueDate: string | null
  createdByName: string
  tags: string[]
  completionPercentage: number
  createdAt?: string | null
  updatedAt?: string | null
}

export interface AdminEmployeeItem {
  id: number
  username: string
  email: string
  role: string
  role_label: string
  is_active: boolean
  permissions: string[]
  has_custom_permissions?: boolean
  last_login?: string | null
  created_at?: string | null
}

export interface AdminRoleTemplate {
  key: string
  label: string
  default_permissions: string[]
}

export interface DetailedPaymentRecord {
  id: number
  invoice_number: string
  payer_name: string
  payer_email: string
  payer_phone: string
  subscriber_type: string
  company_cr: string
  plan_name: string
  subtotal: number
  vat_amount: number
  amount: number
  currency: string
  payment_method: string
  transaction_id: string
  status: string
  notes: string
  date: string
}


