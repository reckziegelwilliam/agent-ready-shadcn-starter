"use client"

import { Toaster } from "@workspace/ui/components/sonner"

import { ThemeProvider } from "@/components/theme-provider"
import { StoreProvider } from "@/lib/store/provider"

/**
 * Client providers for every page. The Toaster must live here: `toast()` calls
 * anywhere in the app render nothing unless a Toaster is mounted.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <ThemeProvider>
        {children}
        <Toaster />
      </ThemeProvider>
    </StoreProvider>
  )
}
