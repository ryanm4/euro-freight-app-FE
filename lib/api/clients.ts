export interface CreateClientPayload {
  name: string
  address: string
  contact_no: string
  contact_person: string
  status: string
  client_type_ids: number[]
  created_by?: string
}

export type UpdateClientPayload = Omit<CreateClientPayload, "created_by">

export async function fetchClients() {
  const res = await fetch("/api/clients")
  if (!res.ok) throw new Error("Failed to fetch clients")
  return res.json()
}

export async function fetchClientById(id: string) {
  const res = await fetch(`/api/clients/${encodeURIComponent(id)}`)
  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to fetch client by ID"
    )
  }

  const response = await res.json()
  return response?.data ?? response
}

export async function updateClient(
  id: string,
  payload: UpdateClientPayload
) {
  const res = await fetch(`/api/clients/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => null)
    throw new Error(
      error?.message ?? error?.error ?? "Failed to update client"
    )
  }

  return res.json()
}

export async function createClient(payload: CreateClientPayload) {
  const res = await fetch("/api/clients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error?.message ?? "Failed to create client")
  }

  return res.json()
}

