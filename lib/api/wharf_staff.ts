import { StaffApi, STAFF_PAYLOAD, STAFF_RECORD } from "@/modules/staff/types"

export async function fetchWharfStaff() {
  const res = await fetch("/api/wharf-staff")
  if (!res.ok) throw new Error("Failed to fetch wharf staff")
  return res.json()
}

export async function fetchWharfStaffById(id: string): Promise<STAFF_RECORD> {
  const res = await fetch(`/api/wharf-staff/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch wharf staff by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createWharfStaff(payload: STAFF_PAYLOAD) {
  const res = await fetch("/api/wharf-staff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to create wharf staff"
    )
  }

  return res.json()
}

export async function updateWharfStaff(
  id: string,
  payload: STAFF_PAYLOAD
) {
  const res = await fetch(`/api/wharf-staff/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to update wharf staff"
    )
  }

  return res.json()
}

export const wharfStaffApi: StaffApi = {
  list: fetchWharfStaff,
  byId: fetchWharfStaffById,
  create: createWharfStaff,
  update: updateWharfStaff,
}
