import { afterEach, describe, expect, it, vi } from "vitest"

async function load(value: string | undefined) {
  vi.resetModules()
  if (value === undefined) vi.stubEnv("NEXT_PUBLIC_API_URL", "")
  else vi.stubEnv("NEXT_PUBLIC_API_URL", value)
  return import("@/lib/api")
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("API_URL", () => {
  it("uses the built-in demo API when NEXT_PUBLIC_API_URL is unset", async () => {
    const api = await load(undefined)
    expect(api.API_URL).toBe("/api")
    expect(api.IS_DEMO_API).toBe(true)
  })

  it("treats a same-origin path as demo mode", async () => {
    const api = await load("/api/")
    expect(api.API_URL).toBe("/api")
    expect(api.IS_DEMO_API).toBe(true)
  })

  it("uses a real API when NEXT_PUBLIC_API_URL is an absolute URL", async () => {
    const api = await load("http://localhost:4000/")
    expect(api.API_URL).toBe("http://localhost:4000")
    expect(api.IS_DEMO_API).toBe(false)
  })
})

function response(status: number, body: unknown, ok = status < 400) {
  return {
    ok,
    status,
    json: async () => {
      if (typeof body === "string") return JSON.parse(body)
      return body
    },
  } as Response
}

describe("errorMessage", () => {
  it("hides server internals on a 5xx and uses the fallback", async () => {
    const { errorMessage } = await load(undefined)
    const res = response(500, { message: "ECONNREFUSED 10.0.0.4:5432" })
    expect(await errorMessage(res, "Failed to load tasks")).toBe("Failed to load tasks")
  })

  it("shows the server's message for a 4xx", async () => {
    const { errorMessage } = await load(undefined)
    const res = response(409, { message: "An account with this email already exists" })
    expect(await errorMessage(res, "Registration failed")).toBe(
      "An account with this email already exists",
    )
  })

  it("joins NestJS validation messages", async () => {
    const { errorMessage } = await load(undefined)
    const res = response(400, { message: ["title should not be empty", "priority must be valid"] })
    expect(await errorMessage(res, "Failed")).toBe(
      "title should not be empty. priority must be valid",
    )
  })

  it("uses the fallback when the error body is not JSON", async () => {
    const { errorMessage } = await load(undefined)
    expect(await errorMessage(response(400, "{not json"), "Failed")).toBe("Failed")
  })
})

describe("readJson", () => {
  it("returns the parsed body", async () => {
    const { readJson } = await load(undefined)
    expect(await readJson(response(200, [{ id: "1" }]), "Failed")).toEqual([{ id: "1" }])
  })

  it("throws the fallback instead of the parser's message on a malformed body", async () => {
    const { readJson } = await load(undefined)
    await expect(readJson(response(200, "{not json"), "Failed to load tasks")).rejects.toThrow(
      /^Failed to load tasks$/,
    )
  })
})
