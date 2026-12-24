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
}
