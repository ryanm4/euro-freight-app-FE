export interface STAFF_RECORD {
  id: number
  name: string
  contact_no: string
}

export interface STAFF_PAYLOAD {
  name: string
  contact_no: string
}

export interface StaffApi {
  list: () => Promise<unknown>
  byId: (id: string) => Promise<STAFF_RECORD>
  create: (payload: STAFF_PAYLOAD) => Promise<unknown>
  update: (id: string, payload: STAFF_PAYLOAD) => Promise<unknown>
}
