/**
 * features/admin/services/admin.service.ts
 *
 * REST API client for Faeda Admin Governance Console.
 */
import { apiClient } from "@/lib/api-client"
import { API_CONFIG } from "@/config/api"
import type {
  AdminDashboardData,
  AdminUsersResponse,
  AdminJobsResponse,
  AdminAuditLogsResponse,
  AdminReportsResponse,
  AdminSettingsResponse,
  AdminTicketsResponse,
  AdminCategoriesResponse,
  AdminHiredCandidatesResponse,
  AdminCompaniesResponse,
} from "../types/admin.types"

class AdminService {
  /** Fetch dashboard KPIs, pending queues, and recent activity */
  async getDashboard(): Promise<AdminDashboardData> {
    const { data } = await apiClient.get<AdminDashboardData>(
      API_CONFIG.ENDPOINTS.ADMIN.DASHBOARD
    )
    return data
  }

  /** Fetch unified list of users (candidates, companies, universities, admins) */
  async getUsers(params?: {
    type?: string
    status?: string
    q?: string
    page?: number
    per_page?: number
  }): Promise<AdminUsersResponse> {
    const { data } = await apiClient.get<AdminUsersResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.USERS,
      { params }
    )
    return data
  }

  /** Update user active / suspended / banned status */
  async updateUserStatus(
    type: string,
    id: number | string,
    status: 'active' | 'suspended' | 'banned',
    reason?: string
  ): Promise<{ success: boolean; message: string; status: string }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.USER_STATUS(type, id),
      { status, reason }
    )
    return data
  }

  /** Toggle verification checkmark badge */
  async toggleUserVerification(
    type: string,
    id: number | string,
    is_verified: boolean
  ): Promise<{ success: boolean; message: string; is_verified: boolean }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.USER_VERIFY(type, id),
      { is_verified }
    )
    return data
  }

  /** Delete a user account */
  async deleteUser(
    type: string,
    id: number | string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(
      API_CONFIG.ENDPOINTS.ADMIN.USER_DELETE(type, id)
    )
    return data
  }

  /** Fetch job postings with status filter and search */
  async getJobs(params?: {
    status?: string
    q?: string
    page?: number
    per_page?: number
  }): Promise<AdminJobsResponse> {
    const { data } = await apiClient.get<AdminJobsResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.JOBS,
      { params }
    )
    return data
  }

  /** Approve, reject, or archive a job posting */
  async updateJobStatus(
    id: number | string,
    status: 'approved' | 'rejected' | 'pending' | 'archived',
    note?: string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.JOB_STATUS(id),
      { status, note }
    )
    return data
  }

  /** Delete a job posting */
  async deleteJob(
    id: number | string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(
      API_CONFIG.ENDPOINTS.ADMIN.JOB_DELETE(id)
    )
    return data
  }

  /** Fetch system audit logs */
  async getAuditLogs(params?: {
    action?: string
    q?: string
    page?: number
    per_page?: number
  }): Promise<AdminAuditLogsResponse> {
    const { data } = await apiClient.get<AdminAuditLogsResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.AUDIT_LOGS,
      { params }
    )
    return data
  }

  /** Fetch abuse/moderation reports */
  async getReports(params?: {
    status?: string
    page?: number
    per_page?: number
  }): Promise<AdminReportsResponse> {
    const { data } = await apiClient.get<AdminReportsResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.REPORTS,
      { params }
    )
    return data
  }

  /** Resolve or dismiss an abuse report */
  async updateReportStatus(
    id: number | string,
    status: 'resolved' | 'dismissed' | 'reviewing',
    notes?: string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.REPORT_STATUS(id),
      { status, notes }
    )
    return data
  }

  /** Retrieve platform system settings */
  async getSettings(): Promise<AdminSettingsResponse> {
    const { data } = await apiClient.get<AdminSettingsResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.SETTINGS
    )
    return data
  }

  /** Save dynamic platform settings */
  async updateSettings(
    settings: Record<string, any>
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.put(
      API_CONFIG.ENDPOINTS.ADMIN.SETTINGS,
      { settings }
    )
    return data
  }

  /** Fetch support tickets */
  async getTickets(params?: {
    status?: string
    page?: number
    per_page?: number
  }): Promise<AdminTicketsResponse> {
    const { data } = await apiClient.get<AdminTicketsResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.TICKETS,
      { params }
    )
    return data
  }

  /** Reply or update status on support ticket */
  async updateTicket(
    id: number | string,
    payload: { status?: 'open' | 'closed'; admin_reply?: string }
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.TICKET_UPDATE(id),
      payload
    )
    return data
  }

  /** Fetch taxonomy categories, cities, and job types */
  async getCategories(): Promise<AdminCategoriesResponse> {
    const { data } = await apiClient.get<AdminCategoriesResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.CATEGORIES
    )
    return data
  }

  /** Create a new category, city, or job type */
  async createCategory(payload: {
    type: 'category' | 'city' | 'job_type'
    name_ar: string
    name_en?: string
    icon?: string
  }): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.post(
      API_CONFIG.ENDPOINTS.ADMIN.CATEGORIES,
      payload
    )
    return data
  }

  /** Delete a category, city, or job type */
  async deleteCategory(
    type: 'category' | 'city' | 'job_type',
    id: number | string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(
      API_CONFIG.ENDPOINTS.ADMIN.CATEGORY_DELETE(type, id)
    )
    return data
  }

  /** Toggle active status on category, city, or job type */
  async toggleCategory(
    type: 'category' | 'city' | 'job_type',
    id: number | string
  ): Promise<{ success: boolean; message: string; is_active: boolean }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.CATEGORY_TOGGLE(type, id)
    )
    return data
  }

  /** Fetch real hired candidates analytics from backend */
  async getHiredCandidates(params?: {
    q?: string
    city?: string
    country?: string
    major?: string
    university?: string
    employment_type?: string
    salary_range?: string
    page?: number
    per_page?: number
  }): Promise<AdminHiredCandidatesResponse> {
    const { data } = await apiClient.get<AdminHiredCandidatesResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.HIRED_CANDIDATES,
      { params }
    )
    return data
  }

  /** Fetch registered companies directory with verification status and KPIs */
  async getCompanies(params?: {
    verified?: string
    q?: string
    page?: number
    per_page?: number
  }): Promise<AdminCompaniesResponse> {
    const { data } = await apiClient.get<AdminCompaniesResponse>(
      API_CONFIG.ENDPOINTS.ADMIN.COMPANIES,
      { params }
    )
    return data
  }

  /** Direct verify/approve or revoke verification for a company */
  async verifyCompanyDirect(
    companyId: number | string,
    is_verified: boolean
  ): Promise<{ success: boolean; message: string; company_id: number; is_verified: boolean }> {
    const { data } = await apiClient.patch(
      API_CONFIG.ENDPOINTS.ADMIN.COMPANY_VERIFY(companyId),
      { is_verified }
    )
    return data
  }

  // ─────────────────────────────────────────────────────────────
  // Step 1: Client Engagement Hall Telemetry
  // ─────────────────────────────────────────────────────────────
  async getClientHallAnalytics(): Promise<import('../types/admin.types').ClientHallAnalytics> {
    const { data } = await apiClient.get<import('../types/admin.types').ClientHallAnalytics>(
      '/api/v1/admin/analytics/client-hall'
    )
    return data
  }

  // ─────────────────────────────────────────────────────────────
  // Step 1: Scientific Research Desk
  // ─────────────────────────────────────────────────────────────
  async getScientificResearches(params?: {
    q?: string
    field?: string
    status?: string
  }): Promise<{ success: boolean; total: number; researches: import('../types/admin.types').ScientificResearchItem[] }> {
    const { data } = await apiClient.get('/api/v1/admin/scientific-research', { params })
    return data
  }

  async createScientificResearch(
    payload: Partial<import('../types/admin.types').ScientificResearchItem>
  ): Promise<{ success: boolean; message: string; research: import('../types/admin.types').ScientificResearchItem }> {
    const { data } = await apiClient.post('/api/v1/admin/scientific-research', payload)
    return data
  }

  async updateScientificResearch(
    id: number | string,
    payload: Partial<import('../types/admin.types').ScientificResearchItem>
  ): Promise<{ success: boolean; message: string; research: import('../types/admin.types').ScientificResearchItem }> {
    const { data } = await apiClient.put(`/api/v1/admin/scientific-research/${id}`, payload)
    return data
  }

  async deleteScientificResearch(
    id: number | string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(`/api/v1/admin/scientific-research/${id}`)
    return data
  }

  // ─────────────────────────────────────────────────────────────
  // Departments, Employees & Tasks Management (No Job Titles)
  // ─────────────────────────────────────────────────────────────
  async getDepartments(): Promise<{
    success: boolean
    departments: import('../types/admin.types').DepartmentItem[]
  }> {
    const { data } = await apiClient.get('/api/v1/admin/departments')
    return data
  }

  async createDepartment(payload: {
    nameEn: string
    nameAr?: string
    presetTasks?: string[]
  }): Promise<{ success: boolean; message: string; department: import('../types/admin.types').DepartmentItem }> {
    const { data } = await apiClient.post('/api/v1/admin/departments', payload)
    return data
  }

  async deleteDepartment(id: number | string): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(`/api/v1/admin/departments/${id}`)
    return data
  }

  async getEmployeeTasks(params?: {
    q?: string
    department?: string
    employee?: string
    status?: string
  }): Promise<{ success: boolean; total: number; tasks: import('../types/admin.types').EmployeeTaskItem[] }> {
    const { data } = await apiClient.get('/api/v1/admin/tasks', { params })
    return data
  }

  async createEmployeeTask(
    payload: Partial<import('../types/admin.types').EmployeeTaskItem> & { dueDays?: number }
  ): Promise<{ success: boolean; message: string; task: import('../types/admin.types').EmployeeTaskItem }> {
    const { data } = await apiClient.post('/api/v1/admin/tasks', payload)
    return data
  }

  async updateTaskStatus(
    id: number | string,
    status: string,
    completionPercentage?: number
  ): Promise<{ success: boolean; message: string; task: import('../types/admin.types').EmployeeTaskItem }> {
    const { data } = await apiClient.patch(`/api/v1/admin/tasks/${id}/status`, {
      status,
      completionPercentage,
    })
    return data
  }

  async updateTaskDetails(
    id: number | string,
    payload: Partial<import('../types/admin.types').EmployeeTaskItem>
  ): Promise<{ success: boolean; message: string; task: import('../types/admin.types').EmployeeTaskItem }> {
    const { data } = await apiClient.put(`/api/v1/admin/tasks/${id}`, payload)
    return data
  }

  async deleteEmployeeTask(
    id: number | string
  ): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(`/api/v1/admin/tasks/${id}`)
    return data
  }

  // ─────────────────────────────────────────────────────────────
  // Admin Self, Employees RBAC & Detailed Payments Control
  // ─────────────────────────────────────────────────────────────
  async getAdminMe(): Promise<{
    success: boolean
    admin: {
      id: number
      username: string
      email: string
      role: string
      role_label: string
      is_active: boolean
      permissions: string[]
    }
  }> {
    const { data } = await apiClient.get('/api/v1/admin/me')
    return data
  }

  async getEmployees(): Promise<{
    success: boolean
    roles: import('../types/admin.types').AdminRoleTemplate[]
    all_permissions: string[]
    employees: import('../types/admin.types').AdminEmployeeItem[]
  }> {
    const { data } = await apiClient.get('/api/v1/admin/employees')
    return data
  }

  async createEmployee(payload: {
    username: string
    email: string
    password: string
    role: string
    permissions?: string[]
  }): Promise<{ success: boolean; message: string; employee: import('../types/admin.types').AdminEmployeeItem }> {
    const { data } = await apiClient.post('/api/v1/admin/employees', payload)
    return data
  }

  async updateEmployee(
    id: number,
    payload: { role?: string; is_active?: boolean; permissions?: string[] | null }
  ): Promise<{ success: boolean; message: string; employee: import('../types/admin.types').AdminEmployeeItem }> {
    const { data } = await apiClient.patch(`/api/v1/admin/employees/${id}`, payload)
    return data
  }

  async deleteEmployee(id: number): Promise<{ success: boolean; message: string }> {
    const { data } = await apiClient.delete(`/api/v1/admin/employees/${id}`)
    return data
  }

  async getDetailedPayments(params?: {
    q?: string
    currency?: string
    status?: string
  }): Promise<{
    success: boolean
    total: number
    totals_by_currency: Record<string, number>
    payments: import('../types/admin.types').DetailedPaymentRecord[]
    plans: any[]
  }> {
    const { data } = await apiClient.get('/api/v1/admin/billing/payments', { params })
    return data
  }

  async createBillingPlan(payload: Record<string, any>): Promise<{ success: boolean; plan: any }> {
    const { data } = await apiClient.post('/api/v1/admin/billing/plans', payload)
    return data
  }

  async updateBillingPlan(id: number, payload: Record<string, any>): Promise<{ success: boolean; plan: any }> {
    const { data } = await apiClient.put(`/api/v1/admin/billing/plans/${id}`, payload)
    return data
  }
}

export const adminService = new AdminService()

