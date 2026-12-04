import { createStore } from 'zustand/vanilla'

const DEFAULT_DASHBOARD_VIEW = 'list'

/** Each provider owns its store; no mutable instance is shared by server requests. */
export function createUiStore() {
  return createStore((set) => ({
    dashboardView: DEFAULT_DASHBOARD_VIEW,
    isProjectCreationOpen: false,
    openProjectCreation: () => set({ isProjectCreationOpen: true }),
    closeProjectCreation: () => set({ isProjectCreationOpen: false }),
    setDashboardView: (dashboardView) => {
      if (!['list', 'kanban', 'projects'].includes(dashboardView)) return
      set({ dashboardView })
    },
    reset: () =>
      set({
        dashboardView: DEFAULT_DASHBOARD_VIEW,
        isProjectCreationOpen: false,
      }),
  }))
}
