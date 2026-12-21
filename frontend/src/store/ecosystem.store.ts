import { create } from "zustand"
import { persist } from "zustand/middleware"

export type EcosystemPillar = "wazayif" | "seerat" | "incubator"

export interface IncubatedProjectItem {
  id: number
  title: string
  team: string
  tag: string
  note: string
  views: number
  sourceUrl?: string
  createdAt: string
}

interface EcosystemState {
  manualPillar: EcosystemPillar | null
  incubatedProjects: IncubatedProjectItem[]
  engagementPoints: number
  completedActions: string[]
  setManualPillar: (pillar: EcosystemPillar | null) => void
  submitProjectToIncubator: (proj: {
    title: string
    team?: string
    tag?: string
    note?: string
    sourceUrl?: string
  }) => IncubatedProjectItem
  recordAction: (actionId: string, bonusPoints?: number) => void
}

export function resolvePillarFromPath(pathname: string): EcosystemPillar {
  if (
    pathname.startsWith("/candidate/profile") ||
    pathname.startsWith("/candidate/cv") ||
    pathname.startsWith("/candidate/market-value") ||
    pathname.startsWith("/market-trends") ||
    pathname.startsWith("/card/") ||
    pathname.startsWith("/stand/") ||
    pathname.startsWith("/portfolio/")
  ) {
    return "seerat"
  }
  if (
    pathname.startsWith("/university/incubator") ||
    pathname.startsWith("/university/dashboard") ||
    pathname.startsWith("/candidate/coop") ||
    pathname.startsWith("/university/coop")
  ) {
    return "incubator"
  }
  return "wazayif"
}

export const useEcosystemStore = create<EcosystemState>()(
  persist(
    (set, get) => ({
      manualPillar: null,
      incubatedProjects: [],
      engagementPoints: 120,
      completedActions: [],

      setManualPillar: (pillar) => set({ manualPillar: pillar }),

      submitProjectToIncubator: (proj) => {
        const existing = get().incubatedProjects.find(
          (p) => p.title.trim().toLowerCase() === proj.title.trim().toLowerCase()
        )
        if (existing) return existing

        const created: IncubatedProjectItem = {
          id: Date.now(),
          title: proj.title.trim(),
          team: proj.team?.trim() || "مبادرة مرشح فائدة",
          tag: proj.tag?.trim() || "مشروع سيرة",
          note: proj.note?.trim() || "مقدم من ملف السيرة",
          views: 14,
          sourceUrl: proj.sourceUrl,
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set((s) => ({
          incubatedProjects: [created, ...s.incubatedProjects],
          engagementPoints: s.engagementPoints + 25,
          completedActions: s.completedActions.includes("incubate_project")
            ? s.completedActions
            : [...s.completedActions, "incubate_project"],
        }))
        return created
      },

      recordAction: (actionId, bonusPoints = 15) => {
        set((s) => {
          const already = s.completedActions.includes(actionId)
          return {
            engagementPoints: already ? s.engagementPoints : s.engagementPoints + bonusPoints,
            completedActions: already ? s.completedActions : [...s.completedActions, actionId],
          }
        })
      },
    }),
    {
      name: "faeda-ecosystem-state",
    }
  )
)
