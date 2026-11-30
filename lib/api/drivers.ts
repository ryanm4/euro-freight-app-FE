export async function fetchDrivers() {
  const res = await fetch("/api/drivers")
  if (!res.ok) throw new Error("Failed to fetch drivers")
  return res.json()
}

export interface DriverPayload {
  name: string
  nic_no: string
  manufacturer_id: number
  contact_no: string
}

export async function fetchDriverById(id: string) {
  const res = await fetch(`/api/drivers/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch driver by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createDriver(payload: DriverPayload) {
  const res = await fetch("/api/drivers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to create driver")
  }

  return res.json()
}

export async function updateDriver(id: string, payload: DriverPayload) {
  const res = await fetch(`/api/drivers/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to update driver")
  }

  return res.json()
}
