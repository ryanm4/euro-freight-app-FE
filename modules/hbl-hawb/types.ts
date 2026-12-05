export interface HBL_HAWB {
  manufacture: any
  client: any
  id: number
  client_id?: string
  manufacture_id?: number | null
  date?: string | null
  type?: string | null
  shipment_id?: number | null
  planned_vessel_name?: string | null
  voyage_no?: string | null
  etd?: string | null
  eta?: string | null
  actual_etd?: string | null
  actual_eta?: string | null
  arrival_port?: string | null
  final_place_of_delivery?: string | null
  ports?: {
    id?: number
    port: string
    status: string
    eta: string | null
  }[]
  inland_location?: string | null
  mbl_mawb_no?: string | null
  status?: string | null
  no_pieces?: number | null
  gross_weight?: string | null
  chargeable_weight?: string | null
  cbm?: string | null
  container_seal_no?: string | null
  onboard_date?: string | null
  total_freight_cost?: string | null
  created_by?: string | null
  created_on?: string | null
  updated_by?: string | null
  updated_on?: string | null
  grns: [GRN]
}

export interface GRN {
  id: number
  gdn_id?: number | null
  client_id?: string | null
  date?: string | null
  manufacture_id?: string | null
  quantity?: number | null
  status?: string | null
}
