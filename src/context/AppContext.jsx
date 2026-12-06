import { createContext, useContext, useMemo, useState } from 'react';

const AppContext = createContext(null);

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'DirectPro';

/**
 * Lightweight application-level UI context (e.g., sidebar collapse state).
 * Authentication state is intentionally omitted in this foundation phase.
 */
export function AppProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const value = useMemo(
    () => ({
      appName: APP_NAME,
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebarCollapsed: () => setSidebarCollapsed((prev) => !prev),
    }),
    [sidebarCollapsed]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
