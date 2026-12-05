export async function fetchHBLHAWBs(status?: string, mode?: string) {
  const params = new URLSearchParams()
  if (status) params.set("status", status)
  if (mode) params.set("mode", mode)

  const qs = params.toString()
  const url = qs ? `/api/hbl_hawbs?${qs}` : "/api/hbl_hawbs"
  const res = await fetch(url)
  if (!res.ok) throw new Error("Failed to fetch HBL/HAWBs")
  return res.json()
}

export interface BillOfLadingPort {
  port: string
  status: string
  eta: string | null
}

export interface CreateBillOfLadingPayload {
  client_id: number
  manufacture_id: number
  date: string
  type: string
  planned_vessel_name: string
  voyage_no: string
  etd: string
  eta: string
  actual_etd: string | null
  actual_eta: string | null
  arrival_port: string
  final_place_of_delivery: string | null
  inland_location: string
  mbl_mawb_no: string
  house_bl_no: string
  status: string
  no_pieces: number
  gross_weight: string | number
  chargeable_weight: string | number
  cbm: string | number
  container_seal_no: string
  onboard_date: string
  created_by: string
  shipment_ids: number[]
  grn_ids: number[]
  ports: BillOfLadingPort[]
  shipper_id: number
  consignee_id: number
  notify_id: number
  total_freight_cost: string | number
}

export interface CreateBillOfLadingInput {
  client: string
  manufacturer: string
  date: string
  type: string
  vesselName: string
  voyageNo: string
  estimatedTimeOfDelivery: string
  estimatedTimeOfArrival: string
  arrivalPort: string
  finalPlaceOfDelivery: string
  inlandLocation: string
  mblMawbNo: string
  house_bl_no: string
  noOfPieces: string
  grossWeight: string
  chargeableWeight: string
  cbm: string
  containerSealNo: string
  onboardedDate: string
  actualTimeOfDelivery: string
  actualTimeOfArrival: string
  selectedShipmentIds?: Set<number>
  selectedGrnIds: Set<number>
  ports: { id: number; port: string; status: string; eta: string }[]
  status: string
  shipperId: string
  consigneeId: string
  notifyId: string
  total_freight_cost: string
}

const formatDate = (val: string) =>
  val ? new Date(val).toISOString().slice(0, 19).replace("T", " ") : ""

const formatPortEta = (value: string): string | null => {
  if (!value) return null

  const [date, time] = value.split("T")
  if (!date || !time) throw new Error("Invalid port ETA")

  return `${date} ${time.length === 5 ? `${time}:00` : time}`
}

function buildBillOfLadingPayload(
  input: CreateBillOfLadingInput
): CreateBillOfLadingPayload {
  return {
    client_id: Number(input.client),
    manufacture_id: Number(input.manufacturer),
    date: formatDate(input.date),
    type: input.type,
    planned_vessel_name: input.vesselName,
    voyage_no: input.voyageNo,
    etd: formatDate(input.estimatedTimeOfDelivery),
    eta: formatDate(input.estimatedTimeOfArrival),
    actual_etd: input.actualTimeOfDelivery ? formatDate(input.actualTimeOfDelivery) : null,
    actual_eta: input.actualTimeOfArrival ? formatDate(input.actualTimeOfArrival) : null,
    arrival_port: input.arrivalPort,
    final_place_of_delivery: input.finalPlaceOfDelivery || null,
    inland_location: input.inlandLocation,
    mbl_mawb_no: input.mblMawbNo,
    house_bl_no: input.house_bl_no,
    status: input.status,
    no_pieces: Number(input.noOfPieces) || 0,
    gross_weight: input.grossWeight,
    chargeable_weight: input.chargeableWeight,
    cbm: input.cbm,
    container_seal_no: input.containerSealNo,
    onboard_date: formatDate(input.onboardedDate),
    created_by: "admin",
    shipment_ids: Array.from(input.selectedShipmentIds ?? []),
    grn_ids: Array.from(input.selectedGrnIds ?? []),
    ports: input.ports
      .filter((port) => port.port.trim() !== "")
      .map((port) => ({
        port: port.port.trim(),
        status: port.status,
        eta: formatPortEta(port.eta),
      })),
    shipper_id: Number(input.shipperId),
    consignee_id: Number(input.consigneeId),
    notify_id: Number(input.notifyId),
    total_freight_cost: Number(input.total_freight_cost) || 0,
  }
}

export async function createBillOfLading(input: CreateBillOfLadingInput) {
  const payload = buildBillOfLadingPayload(input)

  const res = await fetch("/api/hbl_hawbs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error?.message ?? "Failed to create Bill of Lading")
  }

  return res.json()
}

export async function fetchBillOfLadingById(id: string) {
  const res = await fetch(`/api/hbl_hawbs/${id}`)
  if (!res.ok) throw new Error("Failed to fetch bill of lading by ID")
  return res.json()
}

export async function updateBillOfLading(
  id: string,
  input: CreateBillOfLadingInput
) {
  const payload = buildBillOfLadingPayload(input)

  const res = await fetch(`/api/hbl_hawbs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error?.message ?? "Failed to update Bill of Lading")
  }

  return res.json()
}
