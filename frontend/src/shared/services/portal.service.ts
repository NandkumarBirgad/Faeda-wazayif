import { apiClient } from "@/lib/api-client"

export const portalService = {
  // #10 Candidate Experience
  async getExperience() {
    const res = await apiClient.get("/api/v1/candidate/experience")
    return res.data?.data || []
  },
  async addExperience(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/candidate/experience", payload)
    return res.data
  },
  async deleteExperience(id: string) {
    const res = await apiClient.delete(`/api/v1/candidate/experience/${id}`)
    return res.data
  },

  // #11 Plans Checkout
  async checkoutPlan(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/plans/checkout", payload)
    return res.data
  },

  // Unified Ecosystem Shop Orders (/shop)
  async createShopOrder(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/shop/orders", payload)
    return res.data
  },

  // #6 Team Recruit
  async recruitTeam(teamId: string, payload: Record<string, unknown>) {
    const res = await apiClient.post(`/api/v1/portal/teams/${teamId}/recruit`, payload)
    return res.data
  },

  // #26 Co-op Coordinator
  async getCoopCoordinator() {
    const res = await apiClient.get("/api/v1/university/coop-coordinator")
    return res.data
  },
  async addFaculty(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/university/coop-coordinator/faculty", payload)
    return res.data
  },
  async deleteFaculty(id: string) {
    const res = await apiClient.delete(`/api/v1/university/coop-coordinator/faculty/${id}`)
    return res.data
  },

  // #27 & #33 Evaluations
  async submitEvaluation(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/university/evaluations", payload)
    return res.data
  },
  async updateEvaluationStatus(id: string, status: string) {
    const res = await apiClient.patch(`/api/v1/university/evaluations/${id}`, { status })
    return res.data
  },

  // #29 Structure Matrix
  async getPermissionsMatrix() {
    const res = await apiClient.get("/api/v1/university/structure/matrix")
    return res.data?.matrix
  },
  async savePermissionsMatrix(matrix: unknown) {
    const res = await apiClient.put("/api/v1/university/structure/matrix", { matrix })
    return res.data
  },

  // #30 University Registration
  async registerUniversity(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/university/register", payload)
    return res.data
  },

  // #32 Access Management
  async getAccess() {
    const res = await apiClient.get("/api/v1/university/access")
    return res.data
  },
  async inviteAccessUser(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/university/access/invite", payload)
    return res.data
  },
  async updateAccessSecurity(security: Record<string, boolean>) {
    const res = await apiClient.put("/api/v1/university/access/security", security)
    return res.data
  },

  // Connected Ecosystem Sites Manager (/admin/sites)
  async getConnectedSites(): Promise<Array<{
    id: string
    brand_key: "wazayif" | "seerat" | "incubator"
    name_ar: string
    name_en: string
    url: string
    is_active: boolean
  }>> {
    const res = await apiClient.get("/api/v1/portal/sites")
    return res.data?.sites || []
  },
  async createConnectedSite(payload: {
    brand_key: "wazayif" | "seerat" | "incubator"
    name_ar: string
    name_en: string
    url: string
    is_active?: boolean
  }) {
    const res = await apiClient.post("/api/v1/portal/sites", payload)
    return res.data
  },
  async updateConnectedSite(
    id: string,
    payload: Partial<{
      brand_key: "wazayif" | "seerat" | "incubator"
      name_ar: string
      name_en: string
      url: string
      is_active: boolean
    }>
  ) {
    const res = await apiClient.put(`/api/v1/portal/sites/${id}`, payload)
    return res.data
  },
  async deleteConnectedSite(id: string) {
    const res = await apiClient.delete(`/api/v1/portal/sites/${id}`)
    return res.data
  },

  // Part 2: Unified Products Catalog (/admin/products ↔ /shop)
  async getProducts(params?: { site?: string; active_only?: boolean }): Promise<Array<{
    id: string
    site: "wazayif" | "seerat" | "incubator"
    name_ar: string
    name_en: string
    desc_ar: string
    desc_en: string
    price_sar: number
    old_price_sar: number | null
    badge_ar: string
    badge_en: string
    is_active: boolean
  }>> {
    const res = await apiClient.get("/api/v1/portal/products", { params })
    return res.data?.products || []
  },
  async createProduct(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/products", payload)
    return res.data
  },
  async updateProduct(id: string, payload: Record<string, unknown>) {
    const res = await apiClient.put(`/api/v1/portal/products/${id}`, payload)
    return res.data
  },
  async deleteProduct(id: string) {
    const res = await apiClient.delete(`/api/v1/portal/products/${id}`)
    return res.data
  },

  // Part 4: Live Market Value Estimation Engine
  async estimateMarketValue(payload: {
    domain: string
    years_exp: number
    has_certs: boolean
    city?: string
    education?: string
  }) {
    const res = await apiClient.post("/api/v1/portal/market-value/estimate", payload)
    return res.data?.estimate
  },

  // Smart Card & Stand (#24–#28)
  async getMySmartCard() {
    const res = await apiClient.get("/api/v1/portal/smart-card/me")
    return res.data
  },
  async linkSmartCard(crn: string) {
    const res = await apiClient.post("/api/v1/portal/smart-card/link", { crn })
    return res.data
  },
  async attachCvToCard(payload: {
    crn?: string
    cv_id?: string
    cv_title?: string
    cv_source?: string
    file_name?: string
    full_name?: string
    email?: string
  }) {
    const res = await apiClient.post("/api/v1/portal/smart-card/attach-cv", payload)
    return res.data
  },
  async updateSmartCardSettings(payload: {
    is_active?: boolean
    is_locked?: boolean
    privacy?: { show_phone?: boolean; show_email?: boolean; allow_pdf?: boolean }
  }) {
    const res = await apiClient.put("/api/v1/portal/smart-card/settings", payload)
    return res.data
  },
  async getPublicSmartCard(crn: string) {
    const res = await apiClient.get(`/api/v1/portal/smart-card/public/${encodeURIComponent(crn)}`)
    return res.data?.card
  },
  async getCompanyStand() {
    const res = await apiClient.get("/api/v1/portal/company-stand")
    return res.data
  },
  async addCompanyStand(payload: { name: string; location: string }) {
    const res = await apiClient.post("/api/v1/portal/company-stand/stands", payload)
    return res.data
  },
  async toggleCompanyStandSubscription(status?: "active" | "expired") {
    const res = await apiClient.post("/api/v1/portal/company-stand/subscription", { status })
    return res.data
  },
  async updateIncomingCvStatus(tapId: string, status: "new" | "saved" | "contacted") {
    const res = await apiClient.patch(`/api/v1/portal/company-stand/cvs/${tapId}`, { status })
    return res.data
  },
  async processStandTap(payload: { mode: "valid" | "unlinked" | "no_cv" | "expired" | "auto"; stand_id?: string; crn?: string }) {
    const res = await apiClient.post("/api/v1/portal/company-stand/tap", payload)
    return res.data
  },

  // Group 2: Colleges, Departments & Research (#45–#49)
  async getInnovations() {
    const res = await apiClient.get("/api/v1/portal/innovations")
    return res.data?.innovations || []
  },
  async createInnovation(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/innovations", payload)
    return res.data
  },
  async getResearch() {
    const res = await apiClient.get("/api/v1/portal/research")
    return res.data?.research || []
  },
  async createResearch(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/research", payload)
    return res.data
  },
  async updateResearchStatus(id: string, status: "draft" | "review" | "published") {
    const res = await apiClient.patch(`/api/v1/portal/research/${id}`, { status })
    return res.data
  },
  async deleteResearch(id: string) {
    const res = await apiClient.delete(`/api/v1/portal/research/${id}`)
    return res.data
  },
  async sendDepartmentOutputToViceDean(payload: { dept_id?: string; sections?: Record<string, boolean>; note?: string }) {
    const res = await apiClient.post("/api/v1/portal/department-outputs/send", payload)
    return res.data
  },
  async getViceDeanOutputs() {
    const res = await apiClient.get("/api/v1/portal/vice-dean/outputs")
    return res.data?.departments || []
  },
  async updateViceDeanOutput(deptId: string, status: "approved" | "returned" | "pending") {
    const res = await apiClient.patch(`/api/v1/portal/vice-dean/outputs/${deptId}`, { status })
    return res.data
  },
  async getUniversityOutputs() {
    const res = await apiClient.get("/api/v1/portal/university-outputs")
    return res.data?.colleges || []
  },
  async updateUniversityOutput(colId: string, status: "accepted" | "returned" | "pending") {
    const res = await apiClient.patch(`/api/v1/portal/university-outputs/${colId}`, { status })
    return res.data
  },

  // Interactive Org Chart (Video Reference: Structure Page)
  async getOrgChart(scope = "default") {
    const res = await apiClient.get("/api/v1/portal/org-chart", { params: { scope } })
    return res.data
  },
  async createOrgNode(payload: {
    scope?: string
    name: string
    title: string
    department?: string
    role_level?: string
    color?: string
    parent_id?: string | null
    duties?: string[] | string
  }) {
    const res = await apiClient.post("/api/v1/portal/org-chart", payload)
    return res.data
  },
  async updateOrgNode(
    nodeId: string,
    payload: Partial<{
      scope: string
      name: string
      title: string
      department: string
      role_level: string
      color: string
      parent_id: string | null
      duties: string[] | string
    }>
  ) {
    const res = await apiClient.put(`/api/v1/portal/org-chart/${nodeId}`, payload)
    return res.data
  },
  async deleteOrgNode(nodeId: string, scope = "default") {
    const res = await apiClient.delete(`/api/v1/portal/org-chart/${nodeId}`, { params: { scope } })
    return res.data
  },

  // Account, Switch & Verification Center (#04–#06)
  async getSwitchAccounts() {
    const res = await apiClient.get("/api/v1/portal/accounts/switch")
    return res.data?.data
  },
  async switchAccount(accountId: string, setDefault = false) {
    const res = await apiClient.post("/api/v1/portal/accounts/switch", { account_id: accountId, set_default: setDefault })
    return res.data?.data
  },
  async linkAccountByInvite(payload: { role: string; code: string }) {
    const res = await apiClient.post("/api/v1/portal/accounts/link-invite", payload)
    return res.data
  },
  async getAccountControl() {
    const res = await apiClient.get("/api/v1/portal/account/control")
    return res.data?.data
  },
  async updateAccountControl(payload: Record<string, unknown>) {
    const res = await apiClient.put("/api/v1/portal/account/control", payload)
    return res.data?.data
  },
  async getVerificationCenter() {
    const res = await apiClient.get("/api/v1/portal/verification")
    return res.data
  },
  async updateVerificationItem(itemId: string, status: "not_started" | "in_review" | "verified") {
    const res = await apiClient.patch(`/api/v1/portal/verification/${itemId}`, { status })
    return res.data
  },

  // Language & Region (#07), Global Jobs (#08), Global Universities (#09)
  async getRegionSettings() {
    const res = await apiClient.get("/api/v1/portal/region-settings")
    return res.data
  },
  async getPublicStats(): Promise<{ candidates: number; teams: number; companies: number; jobs: number } | null> {
    const res = await apiClient.get("/api/v1/public/stats")
    return res.data?.stats || null
  },
  async updateRegionSettings(payload: Record<string, string>) {
    const res = await apiClient.put("/api/v1/portal/region-settings", payload)
    return res.data
  },
  async getGlobalJobs() {
    const res = await apiClient.get("/api/v1/portal/global-jobs")
    return res.data
  },
  async toggleSaveGlobalJob(jobId: string) {
    const res = await apiClient.post("/api/v1/portal/global-jobs/save", { job_id: jobId })
    return res.data
  },
  async getGlobalUniversities() {
    const res = await apiClient.get("/api/v1/portal/global-universities")
    return res.data
  },
  async requestUniversityPartnership(uniId: string) {
    const res = await apiClient.post("/api/v1/portal/global-universities/request", { uni_id: uniId })
    return res.data
  },

  // Live APIs for remaining 13 screens (#13, #16, #21, #28, #42, #43, #46, #47, #48, #49, #59, #60)
  async getMyReports() {
    const res = await apiClient.get("/api/v1/portal/my-reports")
    return res.data?.reports
  },
  async getCoopReports() {
    const res = await apiClient.get("/api/v1/portal/coop/reports")
    return res.data?.reports || []
  },
  async createCoopReport(payload: Record<string, unknown>) {
    const res = await apiClient.post("/api/v1/portal/coop/reports", payload)
    return res.data
  },
  async getCoopReportDetail(reportId: string) {
    const res = await apiClient.get(`/api/v1/portal/coop/reports/${encodeURIComponent(reportId)}`)
    return res.data?.report
  },
  async reviewCoopReport(reportId: string, payload: { status: "approved" | "pending" | "revision"; feedback?: string }) {
    const res = await apiClient.put(`/api/v1/portal/coop/reports/${encodeURIComponent(reportId)}/review`, payload)
    return res.data
  },
  async getMyCoopTraining() {
    const res = await apiClient.get("/api/v1/portal/coop/my-training")
    return res.data
  },
  async getTalentPool() {
    const res = await apiClient.get("/api/v1/portal/talent-pool")
    return res.data?.talents || []
  },
  async getTalentProfile(talentId: string) {
    const res = await apiClient.get(`/api/v1/portal/talent/${encodeURIComponent(talentId)}`)
    return res.data?.profile
  },
  async createPortalPost(payload: { body: string; kind?: string; audience?: string; skills?: string[]; media_count?: number }) {
    const res = await apiClient.post("/api/v1/portal/posts", payload)
    return res.data
  },
  async getUniversitiesDirectory() {
    const res = await apiClient.get("/api/v1/portal/universities-directory")
    return res.data?.universities || []
  },
  async getUniversityDetail(uniId: string) {
    const res = await apiClient.get(`/api/v1/portal/universities/${encodeURIComponent(uniId)}`)
    return res.data?.university
  },
  async getUniversityCollege() {
    const res = await apiClient.get("/api/v1/portal/university/college")
    return res.data?.college
  },
  async getUniversityKpis() {
    const res = await apiClient.get("/api/v1/portal/university/kpis")
    return res.data?.kpis
  },
}
