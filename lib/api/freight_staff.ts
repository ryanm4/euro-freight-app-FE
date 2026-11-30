import { StaffApi, STAFF_PAYLOAD, STAFF_RECORD } from "@/modules/staff/types"

export async function fetchFreightStaff() {
  const res = await fetch("/api/freight-staff")
  if (!res.ok) throw new Error("Failed to fetch freight staff")
  return res.json()
}

export async function fetchFreightStaffById(id: string): Promise<STAFF_RECORD> {
  const res = await fetch(`/api/freight-staff/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch freight staff by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createFreightStaff(payload: STAFF_PAYLOAD) {
  const res = await fetch("/api/freight-staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to create freight staff"
    )
  }

  return res.json()
}

export async function updateFreightStaff(
  id: string,
  payload: STAFF_PAYLOAD
) {
  const res = await fetch(`/api/freight-staff/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to update freight staff"
    )
  }

  return res.json()
}

export const freightStaffApi: StaffApi = {
  list: fetchFreightStaff,
  byId: fetchFreightStaffById,
  create: createFreightStaff,
  update: updateFreightStaff,
}
