import {
  DESTINATION_CODE,
  DestinationCodePayload,
} from "@/modules/destination-codes/types"

export async function fetchDestinationCodes(): Promise<DESTINATION_CODE[]> {
  const res = await fetch("/api/port-codes")
  if (!res.ok) throw new Error("Failed to fetch destination codes")

  const response: unknown = await res.json()
  const codes =
    Array.isArray(response)
      ? response
      : typeof response === "object" &&
          response !== null &&
          "data" in response &&
          Array.isArray(response.data)
        ? response.data
        : null

  if (!codes) throw new Error("Unexpected destination code list response")
  return codes as DESTINATION_CODE[]
}

export async function fetchDestinationCodeById(
  id: string
): Promise<DESTINATION_CODE> {
  const res = await fetch(`/api/port-codes/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch destination code"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function createDestinationCode(payload: DestinationCodePayload) {
  const res = await fetch("/api/port-codes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to create destination code"
    )
  }

  return res.json()
}

export async function updateDestinationCode(
  id: string,
  payload: DestinationCodePayload
) {
  const res = await fetch(`/api/port-codes/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to update destination code"
    )
  }

  return res.json()
}
