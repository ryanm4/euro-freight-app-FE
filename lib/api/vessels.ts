import { VESSEL_LIST } from "@/modules/vessels/types"

export interface VesselPayload {
  code: string
  name: string
  imo_no: string
  local_agent: string
}

export async function fetchVessels() {
  const res = await fetch("/api/vessels")
  if (!res.ok) throw new Error("Failed to fetch vessels")
  return res.json()
}

export async function fetchVesselById(id: string): Promise<VESSEL_LIST> {
  const res = await fetch(`/api/vessels/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch vessel by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createVessel(payload: VesselPayload) {
  const res = await fetch("/api/vessels", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to create vessel")
  }

  return res.json()
}

export async function updateVessel(id: string, payload: VesselPayload) {
  const res = await fetch(`/api/vessels/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to update vessel")
  }

  return res.json()
}
