import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarStore {
    isCollapsed: boolean;
    toggleSidebar: () => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useSidebarStore = create<SidebarStore>()(
    persist(
        (set) => ({
            isCollapsed: true,
            toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
            setSidebarCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
        }),
        {
            name: 'admin-sidebar-storage',
        }
    )
);
