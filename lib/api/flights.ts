import { FLIGHT_LIST } from "@/modules/flights/types"

export interface FlightPayload {
  flight_number: string
  airline: string
  local_agent: string
}

export async function fetchFlights() {
  const res = await fetch("/api/flights")
  if (!res.ok) throw new Error("Failed to fetch flights")
  return res.json()
}

export async function fetchFlightById(id: string): Promise<FLIGHT_LIST> {
  const res = await fetch(`/api/flights/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch flight by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createFlight(payload: FlightPayload) {
  const res = await fetch("/api/flights", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to create flight")
  }

  return res.json()
}

export async function updateFlight(id: string, payload: FlightPayload) {
  const res = await fetch(`/api/flights/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(error?.message ?? error?.error ?? "Failed to update flight")
  }

  return res.json()
}
