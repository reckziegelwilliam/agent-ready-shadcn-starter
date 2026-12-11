import { beforeAll, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import { toast } from "sonner"

import { AppProviders } from "@/components/app-providers"

// jsdom has no matchMedia; next-themes and sonner read it for the system theme.
beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
})

describe("AppProviders", () => {
  it("renders toasts fired from anywhere in the app", async () => {
    render(
      <AppProviders>
        <p>page</p>
      </AppProviders>,
    )

    act(() => {
      toast.error("Failed to create task. Changes have been reverted.")
    })

    expect(
      await screen.findByText("Failed to create task. Changes have been reverted."),
    ).toBeInTheDocument()
  })
})
