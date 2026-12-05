export interface CLIENT_TYPE {
  id: number
  name: string
}

export interface CLIENT_LIST {
  id: number
  name: string
  address: string
  contact_no: string
  contact_person: string
  status: "active" | "inactive"
  type: number | null
  created_by: string
  created_on: string | null
  updated_by: string | null
  updated_on: string | null
  client_types?: CLIENT_TYPE[]
}
