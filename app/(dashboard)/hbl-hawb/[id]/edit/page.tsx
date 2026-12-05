"use client"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import {
  fetchBillOfLadingById,
  updateBillOfLading,
} from "@/lib/api/bill_of_lading"
import { fetchClients } from "@/lib/api/clients"
import { fetchGRNs } from "@/lib/api/goods_receive_notes"
import { hasClientType } from "@/modules/clients/utils"
import { CLIENT_LIST } from "@/modules/clients/types"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { IconCalendarFilled, IconPlus, IconTrash } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { format, isValid, parse } from "date-fns"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { fetchShipments } from "@/lib/api/shipments"
import { toast } from "sonner"
import ShipmentSelectionTable from "../../_components/ShipmentSelectionTable"
import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { getUserType } from "@/hooks/common-hooks"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"

interface Port {
  id: number
  port: string
  status: string
  eta: string
}

// Shared parser for the various date-ish string formats coming back from
// the API (yyyy-MM-dd HH:mm:ss, yyyy-MM-dd, or full ISO).
const parseDate = (val: string): Date | undefined => {
  if (!val) return undefined
  let d = parse(val, "yyyy-MM-dd HH:mm:ss", new Date())
  if (isValid(d)) return d
  d = parse(val, "yyyy-MM-dd", new Date())
  if (isValid(d)) return d
  d = new Date(val)
  if (isValid(d)) return d
  return undefined
}

const toDateInputValue = (val?: string | null) =>
  val ? String(val).slice(0, 10) : ""

const toDateTimeInputValue = (val?: string | null) =>
  val ? String(val).replace(" ", "T").slice(0, 16) : ""

export default function HBLHABWEdit() {
  const userType = getUserType()
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)

  const {
    data: res,
    isLoading: isLoadingHbl,
    isError,
  } = useQuery({
    queryKey: ["hbl-hawb", id],
    queryFn: () => fetchBillOfLadingById(id),
    enabled: !!id,
  })

  const [type, setType] = useState("")
  const [hblId, setHblId] = useState("")
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [client, setClient] = useState("")
  const [manufacturer, setManufacturer] = useState("")
  const [mblMawbNo, setMblMawbNo] = useState("")
  const [house_bl_no, setHouse_bl_no] = useState("")
  const [vesselName, setVesselName] = useState("")
  const [estimatedTimeOfDelivery, setEstimatedTimeOfDelivery] = useState("")
  const [voyageNo, setVoyageNo] = useState("")
  const [estimatedTimeOfArrival, setEstimatedTimeOfArrival] = useState("")
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [isAirDestinationEditable, setIsAirDestinationEditable] =
    useState(false)
  const [editAlertOpen, setEditAlertOpen] = useState(false)
  const [editAlertMessage, setEditAlertMessage] = useState("")
  const [pendingEditField, setPendingEditField] = useState<
    "air-destination" | "discharge-port" | null
  >(null)
  const [originPort, setOriginPort] = useState("")
  const [dischargePort, setDischargePort] = useState("")
  const [isDischargePortEditable, setIsDischargePortEditable] = useState(false)
  const [finalPlaceOfDelivery, setFinalPlaceOfDelivery] = useState("")
  const hasManuallyEditedFinalPlace = useRef(false)
  const [actualTimeOfArrival, setActualTimeOfArrival] = useState("")
  const [actualTimeOfDelivery, setActualTimeOfDelivery] = useState("")
  const [arrivalPort, setArrivalPort] = useState("")
  const [inlandLocation, setInlandLocation] = useState("")
  const [noOfPieces, setNoOfPieces] = useState("")
  const [totalPiecesCount, setTotalPiecesCount] = useState("")
  const [grossWeight, setGrossWeight] = useState("")
  const [chargeableWeight, setChargeableWeight] = useState("")
  const [cbm, setCbm] = useState("")
  const [containerSealNo, setContainerSealNo] = useState("")
  const [onboardedDate, setOnboardedDate] = useState("")
  const [remarks, setRemarks] = useState("")
  const [status, setStatus] = useState("saved")
  const [total_freight_cost, setTotalFreightCost] = useState("")

  const [shipperId, setShipperId] = useState("")
  const [consigneeId, setConsigneeId] = useState("")
  const [notifyId, setNotifyId] = useState("")

  const [grnTableData, setGrnTableData] = useState<any[]>([])
  const [shipmentData, setShipmentData] = useState<any>(null)
  const [packingList, setPackingList] = useState<any[]>([])

  const [selectedGrnIds, setSelectedGrnIds] = useState<Set<number>>(new Set())
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<Set<number>>(
    new Set()
  )
  const [ports, setPorts] = useState<Port[]>([
    { id: 1, port: "", status: "PENDING", eta: "" },
  ])
  const {
    data: destinationCodes = [],
    isLoading: isLoadingDestinationCodes,
    isError: isDestinationCodesError,
  } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })
  const airDestinationOptions = destinationCodes.filter(
    (port) => port.type === "AIR"
  )
  const seaPortOptions = destinationCodes.filter(
    (port) => port.type === "SEA"
  )
  const finalPlaceOptions =
    type === "AIR" ? airDestinationOptions : seaPortOptions
  const normalizedFinalPlace = finalPlaceOfDelivery.trim().toLowerCase()
  const selectedFinalPlaceCode = finalPlaceOptions.find(
    (port) =>
      port.code.toLowerCase() === normalizedFinalPlace ||
      port.name.toLowerCase() === normalizedFinalPlace ||
      `${port.code} - ${port.name}`.toLowerCase() === normalizedFinalPlace ||
      normalizedFinalPlace.startsWith(`${port.code.toLowerCase()} - `) ||
      port.code
        .split("-")
        .slice(1)
        .join("-")
        .trim()
        .toLowerCase()
        .startsWith(normalizedFinalPlace)
  )
  const normalizedAirDestination = destination.trim().toLowerCase()
  const selectedAirDestinationPort = normalizedAirDestination
    ? airDestinationOptions.find(
      (port) =>
        port.code.toLowerCase() === normalizedAirDestination ||
        port.name.toLowerCase() === normalizedAirDestination ||
        `${port.code} - ${port.name}`.toLowerCase() ===
          normalizedAirDestination ||
        port.code
          .split("-")
          .slice(1)
          .join("-")
          .trim()
          .toLowerCase()
          .startsWith(normalizedAirDestination)
    )
    : undefined
  const selectedAirDestination =
    selectedAirDestinationPort?.code ?? destination
  const currentDischargePort = dischargePort || destination
  const selectedDischargePort =
    seaPortOptions.find(
      (port) =>
        port.code.toLowerCase() === currentDischargePort.trim().toLowerCase() ||
        port.code
          .split("-")
          .slice(1)
          .join("-")
          .toLowerCase()
          .startsWith(currentDischargePort.trim().toLowerCase())
    )?.code ?? currentDischargePort

  // Populate the form once the HBL/HAWB record loads
  useEffect(() => {
    if (!res?.data) return
    const hbl = res.data
    setHblId(hbl.id ?? "")
    setType(hbl.type ?? "")
    setDate(
      hbl.date ? toDateInputValue(hbl.date) : format(new Date(), "yyyy-MM-dd")
    )
    setClient(hbl.client?.id != null ? String(hbl.client.id) : "")
    setManufacturer(
      hbl.manufacture?.id != null ? String(hbl.manufacture.id) : ""
    )
    setMblMawbNo(hbl.mbl_mawb_no ?? "")
    setHouse_bl_no(hbl.house_bl_no ?? "")
    setVesselName(hbl.planned_vessel_name ?? "")
    setVoyageNo(hbl.voyage_no ?? "")
    setEstimatedTimeOfDelivery(toDateInputValue(hbl.etd))
    setEstimatedTimeOfArrival(toDateInputValue(hbl.eta))
    setActualTimeOfDelivery(toDateInputValue(hbl.actual_etd))
    setActualTimeOfArrival(toDateInputValue(hbl.actual_eta))
    setArrivalPort(hbl.arrival_port ?? "")
    setFinalPlaceOfDelivery(hbl.final_place_of_delivery ?? "")
    hasManuallyEditedFinalPlace.current =
      hbl.final_place_of_delivery != null
    setInlandLocation(hbl.inland_location ?? "")
    setNoOfPieces(hbl.no_pieces != null ? String(hbl.no_pieces) : "")
    setGrossWeight(hbl.gross_weight ?? "")
    setChargeableWeight(hbl.chargeable_weight ?? "")
    setCbm(hbl.cbm ?? "")
    setContainerSealNo(hbl.container_seal_no ?? "")
    setOnboardedDate(toDateInputValue(hbl.onboard_date))
    setRemarks(hbl.remarks ?? "")
    setStatus(hbl.status ?? "saved")
    setTotalFreightCost(hbl.total_freight_cost ?? "")
    setGrnTableData(hbl.grns ?? [])
    setShipmentData(hbl.shipment ?? null)
    setPackingList(hbl.grns ?? [])

    setShipperId(hbl.shipper?.id != null ? String(hbl.shipper.id) : "")
    setConsigneeId(hbl.consignee?.id != null ? String(hbl.consignee.id) : "")
    setNotifyId(hbl.notify?.id != null ? String(hbl.notify.id) : "")

    const grnIds = (hbl.grns ?? []).map((g: any) => g.id)
    setSelectedGrnIds(new Set(grnIds))

    const shipmentIds = new Set<number>()
    if (hbl.shipment?.id) {
      shipmentIds.add(Number(hbl.shipment.id))
    }
    if (hbl.shipment_id) {
      shipmentIds.add(Number(hbl.shipment_id))
    }
    if (Array.isArray(hbl.shipments)) {
      hbl.shipments.forEach((s: any) => {
        const id = typeof s === "object" ? s.id : s
        if (id) shipmentIds.add(Number(id))
      })
    }
    if (Array.isArray(hbl.shipment_ids)) {
      hbl.shipment_ids.forEach((id: any) => {
        if (id) shipmentIds.add(Number(id))
      })
    }
    if (shipmentIds.size === 0 && Array.isArray(hbl.grns)) {
      hbl.grns.forEach((g: any) => {
        const sid = g.shipment_id ?? g.shipment?.id
        if (sid) shipmentIds.add(Number(sid))
      })
    }
    if (shipmentIds.size > 0) {
      setSelectedShipmentIds(shipmentIds)
    }

    if (Array.isArray(hbl.ports) && hbl.ports.length > 0) {
      setPorts(
        hbl.ports.map((p: any, idx: number) => ({
          id: Number(p.id) || idx + 1,
          port: p.port ?? p.value ?? "",
          status: p.status?.toUpperCase() ?? "PENDING",
          eta: toDateTimeInputValue(p.eta),
        }))
      )
    }
  }, [res?.data])

  // FCL and LCL are both sea freight; AIR is the only air mode.
  const shipmentMode = useMemo(() => {
    if (!type) return undefined
    return type === "AIR" ? "AIR" : "SEA"
  }, [type])

  const { data } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })

  const { data: grnData } = useQuery({
    queryKey: ["grns", "COMPLETED", shipmentMode],
    queryFn: () => fetchGRNs("COMPLETED", shipmentMode),
    enabled: !!shipmentMode,
  })

  const clientOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Client")
    ) || []
  }, [data])

  const manufacturerOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Supplier")
    ) || []
  }, [data])

  const shipperOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Supplier")
    ) || []
  }, [data])

  const consigneeOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Consignee")
    ) || []
  }, [data])

  const notifierOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Notify Party")
    ) || []
  }, [data])

  const partyOptions = useMemo(() => data?.data || [], [data])

  const shipper = useMemo(
    () => partyOptions.find((p: any) => String(p.id) === String(shipperId)),
    [partyOptions, shipperId]
  )
  const consignee = useMemo(
    () => partyOptions.find((p: any) => String(p.id) === String(consigneeId)),
    [partyOptions, consigneeId]
  )
  const notifyParty = useMemo(
    () => partyOptions.find((p: any) => String(p.id) === String(notifyId)),
    [partyOptions, notifyId]
  )

  const { data: shipmentsData } = useQuery({
    queryKey: ["shipments"],
    queryFn: () => fetchShipments(),
  })

  const linkedShipment = useMemo(() => {
    const hbl = res?.data
    if (!hbl) return null

    const rawLinked =
      hbl.shipment ?? (Array.isArray(hbl.shipments) ? hbl.shipments[0] : null)
    let linkedId =
      rawLinked?.id ??
      hbl.shipment_id ??
      (Array.isArray(hbl.shipment_ids) ? hbl.shipment_ids[0] : null)

    if (!linkedId && Array.isArray(hbl.grns) && hbl.grns.length > 0) {
      linkedId = hbl.grns[0].shipment_id ?? hbl.grns[0].shipment?.id
    }

    if (!linkedId && !rawLinked) return null

    const rawList = Array.isArray(shipmentsData)
      ? shipmentsData
      : Array.isArray(shipmentsData?.data)
        ? shipmentsData.data
        : []

    const targetId = Number(linkedId ?? rawLinked?.id)
    const fullShipment = rawList.find((s: any) => Number(s.id) === targetId)
    return fullShipment ? { ...rawLinked, ...fullShipment } : rawLinked
  }, [res?.data, shipmentsData])

  const plannedShipments = useMemo(() => {
    const raw = Array.isArray(shipmentsData)
      ? shipmentsData
      : Array.isArray(shipmentsData?.data)
        ? shipmentsData.data
        : []

    const merged = linkedShipment ? [linkedShipment] : []

    raw.forEach((s: any) => {
      if (!merged.some((m: any) => Number(m.id) === Number(s.id))) {
        const statusLower = s.status?.trim().toLowerCase()
        if (
          statusLower === "planned" ||
          statusLower === "draft" ||
          statusLower === "completed"
        ) {
          if (shipmentMode === "AIR") {
            const isAir =
              s.flight_number ||
              s.origin ||
              s.destination ||
              s.hbls?.[0]?.type === "AIR"
            if (isAir) merged.push(s)
          } else if (shipmentMode === "SEA") {
            const isSea =
              s.vessel_name ||
              s.container_number ||
              s.origin_port ||
              s.hbls?.[0]?.type === "SEA" ||
              s.hbls?.[0]?.type === "FCL" ||
              s.hbls?.[0]?.type === "LCL"
            if (isSea) merged.push(s)
          } else {
            merged.push(s)
          }
        }
      }
    })

    return merged
  }, [shipmentsData, linkedShipment, shipmentMode])

  const toggleShipment = (id: number) => {
    setSelectedShipmentIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.clear()
        next.add(id)
      }
      return next
    })
  }

  useEffect(() => {
    if (selectedShipmentIds.size === 0) {
      if (!hasManuallyEditedFinalPlace.current) {
        setFinalPlaceOfDelivery("")
      }
      setVesselName("")
      setVoyageNo("")
      setOrigin("")
      setDestination("")
      setOriginPort("")
      setDischargePort("")
      setFinalPlaceOfDelivery("")
      setEstimatedTimeOfDelivery("")
      setEstimatedTimeOfArrival("")
      setArrivalPort("")
      setNoOfPieces("")
      setTotalPiecesCount("")
      setGrossWeight("")
      setChargeableWeight("")
      setCbm("")
      setSelectedGrnIds(new Set())
      return
    }

    const selectedShipments = plannedShipments.filter((s: any) =>
      selectedShipmentIds.has(s.id)
    )

    if (selectedShipments.length > 0) {
      const s = selectedShipments[0]
      const vesselOrAirline = s.vessel_name ?? s.airline_shipping_line ?? ""
      const voyageOrFlight = s.voyage_number ?? s.flight_number ?? ""
      const orig = s.origin ?? s.origin_port ?? ""
      const dest =
        s.destination ?? s.discharge_port ?? s.final_place_of_delivery ?? ""
      const origPort = s.origin_port ?? s.origin ?? ""
      const dischPort = s.discharge_port ?? s.destination ?? ""
      const finalDeliv = s.final_place_of_delivery ?? s.destination ?? ""
      const etdVal = s.etd_colombo ?? s.etd_origin ?? ""
      const etaVal =
        s.eta_discharge_port ??
        s.eta_destination ??
        s.eta_final_delivery_place ??
        ""

      setVesselName(vesselOrAirline)
      setVoyageNo(voyageOrFlight)
      setOrigin(orig)
      setDestination(dest)
      setOriginPort(origPort)
      setDischargePort(dischPort)
      if (!hasManuallyEditedFinalPlace.current) {
        setFinalPlaceOfDelivery(finalDeliv)
      }
      setEstimatedTimeOfDelivery(etdVal)
      setEstimatedTimeOfArrival(etaVal)
      setArrivalPort(dischPort)

      const grnIds = new Set<number>()
      let totalCartonCount = 0
      let totalPiecesCount = 0
      let totalGrossWeight = 0
      let totalGrossVolume = 0

      selectedShipments.forEach((shipment: any) => {
        const grns = shipment.grns ?? shipment.grn_details ?? []
        grns.forEach((g: any) => {
          const id = typeof g === "object" ? g.id : g
          if (id) grnIds.add(Number(id))

          if (typeof g === "object") {
            // Total Pieces Count: total of quantity across GRNs
            if (g.quantity != null) {
              totalPiecesCount += Number(g.quantity) || 0
            }

            // Total Carton Count: sum of cartoons across GDNs (fallback: packing lists)
            if (Array.isArray(g.gdns) && g.gdns.length > 0) {
              g.gdns.forEach((gdn: any) => {
                const c = gdn.cartoons
                if (c != null) totalCartonCount += Number(c) || 0
              })
            } else if (
              Array.isArray(g.packing_lists) &&
              g.packing_lists.length > 0
            ) {
              g.packing_lists.forEach((pl: any) => {
                if (pl.total_cartons != null)
                  totalCartonCount += Number(pl.total_cartons) || 0
              })
            }

            // Total Gross Weight & Total Gross Volume: get it from gdn / actual_gross_weight & actual_gross_volume
            if (Array.isArray(g.gdns) && g.gdns.length > 0) {
              g.gdns.forEach((gdn: any) => {
                const w = gdn.actual_gross_weight ?? gdn.gross_weight
                if (w != null) totalGrossWeight += parseFloat(String(w)) || 0

                const v = gdn.actual_gross_volume ?? gdn.gross_volume
                if (v != null) totalGrossVolume += parseFloat(String(v)) || 0
              })
            } else if (
              Array.isArray(g.packing_lists) &&
              g.packing_lists.length > 0
            ) {
              g.packing_lists.forEach((pl: any) => {
                if (pl.total_gross_weight_kg != null) {
                  totalGrossWeight +=
                    parseFloat(String(pl.total_gross_weight_kg)) || 0
                }
                const vol = pl.total_cbm ?? pl.total_volume
                if (vol != null) {
                  totalGrossVolume += parseFloat(String(vol)) || 0
                }
              })
            }
          }
        })
        const directGrnIds = shipment.grn_ids ?? []
        directGrnIds.forEach((id: number) => grnIds.add(Number(id)))
      })

      if (grnIds.size > 0) {
        setSelectedGrnIds(grnIds)
      }

      setNoOfPieces(totalCartonCount > 0 ? String(totalCartonCount) : "")
      setTotalPiecesCount(totalPiecesCount > 0 ? String(totalPiecesCount) : "")
      setGrossWeight(
        totalGrossWeight > 0
          ? Number.isInteger(totalGrossWeight)
            ? String(totalGrossWeight)
            : totalGrossWeight.toFixed(3)
          : ""
      )
      setChargeableWeight(
        totalGrossVolume > 0
          ? Number.isInteger(totalGrossVolume)
            ? String(totalGrossVolume)
            : totalGrossVolume.toFixed(3)
          : ""
      )
      setCbm(
        totalGrossVolume > 0
          ? Number.isInteger(totalGrossVolume)
            ? String(totalGrossVolume)
            : totalGrossVolume.toFixed(3)
          : ""
      )
    }
  }, [selectedShipmentIds, plannedShipments])

  const toggleGrn = (id: number) => {
    setSelectedGrnIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const addPort = () => {
    setPorts((prev) => [
      ...prev,
      { id: Date.now(), port: "", status: "PENDING", eta: "" },
    ])
  }

  const removePort = (id: number) => {
    setPorts((prev) => prev.filter((p) => p.id !== id))
  }

  const updatePort = (
    id: number,
    field: "port" | "status" | "eta",
    value: string
  ) => {
    setPorts((prev) =>
      prev.map((port) => (port.id === id ? { ...port, [field]: value } : port))
    )
  }

  const handleSave = async () => {
    // if (!mblMawbNo || mblMawbNo.trim() === "") {
    //   alert("MBL/MAWB No is required.")
    //   return
    // }

    setIsSaving(true)
    try {
      await updateBillOfLading(id, {
        client,
        manufacturer,
        date,
        type,
        vesselName,
        voyageNo,
        estimatedTimeOfDelivery,
        estimatedTimeOfArrival,
        arrivalPort,
        finalPlaceOfDelivery:
          selectedFinalPlaceCode?.code ?? finalPlaceOfDelivery,
        inlandLocation,
        mblMawbNo,
        house_bl_no,
        noOfPieces,
        grossWeight,
        chargeableWeight,
        cbm,
        containerSealNo,
        onboardedDate,
        actualTimeOfDelivery,
        actualTimeOfArrival,
        selectedShipmentIds,
        selectedGrnIds,
        ports,
        status,
        shipperId,
        consigneeId,
        notifyId,
        total_freight_cost,
      })
      toast.success("House bill of lading updated successfully.")
      router.push("/hbl-hawb")
    } catch (err) {
      console.error(err)
      toast.error("Unable to update the house bill of lading. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const PartyDetails = ({ party }: { party: any }) => {
    if (!party) return null
    return (
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 rounded-md border border-neutral-700 bg-[#0A0A0A] p-3 text-xs text-zinc-300">
        <div>
          <span className="text-zinc-500">Name: </span>
          {party.name || "-"}
        </div>
        <div>
          <span className="text-zinc-500">Address: </span>
          {party.address || "-"}
        </div>
        <div>
          <span className="text-zinc-500">Contact No: </span>
          {party.contactNo || party.contact_no || party.phone || "-"}
        </div>
        <div>
          <span className="text-zinc-500">E-mail: </span>
          {party.email || "-"}
        </div>
      </div>
    )
  }

  if (isLoadingHbl) {
    return <div>Loading…</div>
  }

  if (isError || !res?.data) {
    return <>Not found</>
  }

  const totals = (packingList ?? []).reduce(
    (
      acc: {
        total_quantity: number
        total_cartons: number
        weight_kg: number
        total_volume: number
        total_cbm: number
      },
      grn: any
    ) => {
      const packingLists = grn.packing_lists ?? []

      packingLists.forEach((item: any) => {
        acc.total_quantity += Number(item.total_quantity) || 0
        acc.total_cartons += Number(item.total_cartons) || 0
        acc.weight_kg += Number(item.weight_kg) || 0
        acc.total_volume += Number(item.total_volume) || 0
        acc.total_cbm += Number(item.total_cbm) || 0
      })
      return acc
    },
    {
      total_quantity: 0,
      total_cartons: 0,
      weight_kg: 0,
      total_volume: 0,
      total_cbm: 0,
    }
  )

  const dateField = (
    label: string,
    id: string,
    value: string,
    onChange: (v: string) => void,
    disabled = false
  ) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-foreground">
        {label}
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            className={cn(
              "h-9 w-full justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-normal text-zinc-100 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500",
              disabled && "disabled:opacity-100",
              !value && "text-zinc-500"
            )}
          >
            {value
              ? (() => {
                  const d = parseDate(value)
                  return d ? format(d, "PPP") : "Pick a date"
                })()
              : "Pick a date"}
            <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={parseDate(value)}
            onSelect={(selectedDate) => {
              if (selectedDate) onChange(format(selectedDate, "yyyy-MM-dd"))
            }}
            captionLayout="dropdown"
          />
        </PopoverContent>
      </Popover>
    </div>
  )

  return (
    <div className="mx-6 space-y-5">
      <AlertDialog
        open={editAlertOpen}
        onOpenChange={(open) => {
          setEditAlertOpen(open)
          if (!open) setPendingEditField(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You are editing</AlertDialogTitle>
            <AlertDialogDescription>{editAlertMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingEditField === "air-destination") {
                  setIsAirDestinationEditable(true)
                } else if (pendingEditField === "discharge-port") {
                  setIsDischargePortEditable(true)
                }
                setPendingEditField(null)
              }}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="mt-3">
        <PageTitleWithBreadcrumb
          // title={`HBL/HAWB-${id}`}
          title={`HBL-${hblId ?? ""}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "HBL / HAWB", href: "/hbl-hawb" },
          ]}
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push("/hbl-hawb")}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button className="rounded-md" disabled={isSaving} onClick={handleSave}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Shipment Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Core shipment information and transport mode
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {dateField("Date", "date", date, setDate, false)}

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Type
                </Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    <SelectItem value="SEA" disabled={userType === "air"}>
                      Sea
                    </SelectItem>
                    <SelectItem value="AIR" disabled={userType === "sea"}>
                      Air
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Status
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    <SelectItem value="SHIPMENT_OPEN" disabled>
                      SHIPMENT OPEN
                    </SelectItem>
                    <SelectItem value="saved">Saved</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Parties & References
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Customer information and shipment references
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Client
                </Label>
                <Select value={client} onValueChange={setClient}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Client" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {clientOptions.map((c: any) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Manufacturer
                </Label>
                <Select value={manufacturer} onValueChange={setManufacturer}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Manufacturer" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {manufacturerOptions.map((m: any) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="mbl-mawb-no"
                  className="text-xs font-medium text-foreground"
                >
                  MBL / MAWB No
                </Label>
                <Input
                  id="mbl-mawb-no"
                  placeholder="Selected shipment MBL / MAWB No"
                  value={mblMawbNo}
                  onChange={(e) => setMblMawbNo(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="mbl-mawb-no"
                  className="text-xs font-medium text-foreground"
                >
                  House BL No
                </Label>
                <Input
                  id="house-bl-no"
                  placeholder="Enter House BL No"
                  value={house_bl_no}
                  onChange={(e) => setHouse_bl_no(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              HBL Information
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Shipper, consignee and notify party details for the house bill
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Shipper&apos;s Name
                </Label>
                <Select value={shipperId} onValueChange={setShipperId}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Shipper" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {shipperOptions.map((p: any) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <PartyDetails party={shipper} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Consignee&apos;s Name
                </Label>
                <Select value={consigneeId} onValueChange={setConsigneeId}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Consignee" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {consigneeOptions.map((p: any) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <PartyDetails party={consignee} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Notify&apos;s Name
                </Label>
                <Select value={notifyId} onValueChange={setNotifyId}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Notify Party" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {notifierOptions.map((p: any) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <PartyDetails party={notifyParty} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">Shipments</h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              List of available planned shipments
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <ShipmentSelectionTable
                shipments={plannedShipments}
                selectedIds={selectedShipmentIds}
                onToggle={toggleShipment}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Vessel & Schedule
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Vessel details and shipment timeline
            </p>
          </div>

          <div className="space-y-4">
            {type === "AIR" ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="vessel-name"
                    className="text-xs font-medium text-foreground"
                  >
                    Flight Number
                  </Label>
                  <Input
                    id="flight-number"
                    placeholder="Selected shipment Flight Number"
                    value={voyageNo || vesselName}
                    readOnly={true}
                    className="h-9 cursor-text rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="air-origin"
                    className="text-xs font-medium text-foreground"
                  >
                    Origin
                  </Label>
                  <Input
                    id="air-origin"
                    placeholder="Selected shipment Origin"
                    value={origin}
                    readOnly={true}
                    className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="air-destination"
                    className="text-xs font-medium text-foreground"
                  >
                    Destination
                  </Label>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="edit-air-destination"
                      checked={isAirDestinationEditable}
                      onCheckedChange={(checked) => {
                        if (checked === true) {
                          setPendingEditField("air-destination")
                          setEditAlertMessage(
                            "You are editing the destination. Select an AIR port from the list."
                          )
                          setEditAlertOpen(true)
                        } else {
                          setIsAirDestinationEditable(false)
                        }
                      }}
                    />
                    <Label
                      htmlFor="edit-air-destination"
                      className="text-xs font-normal"
                    >
                      Edit Destination
                    </Label>
                  </div>
                  <Select
                    value={selectedAirDestination}
                    onValueChange={setDestination}
                    disabled={
                      !isAirDestinationEditable ||
                      isLoadingDestinationCodes ||
                      isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="air-destination"
                      className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100"
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading destination codes..."
                            : "Select destination"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                      {destination &&
                        selectedAirDestination === destination &&
                        !airDestinationOptions.some(
                          (port) => port.code === destination
                        ) && (
                          <SelectItem value={destination}>
                            {destination}
                          </SelectItem>
                        )}
                      {airDestinationOptions.map((port) => (
                        <SelectItem key={port.id} value={port.code}>
                          {port.code} - {port.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isDestinationCodesError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load destination codes.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="estimated-time-of-delivery"
                    className="text-xs font-medium text-foreground"
                  >
                    ETD - Origin
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild disabled={true}>
                      <Button
                        id="estimated-time-of-delivery"
                        variant="outline"
                        className={cn(
                          "h-9 w-full cursor-default justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-semibold text-zinc-100 disabled:opacity-100",
                          !estimatedTimeOfDelivery && "text-zinc-500"
                        )}
                      >
                        {estimatedTimeOfDelivery
                          ? (() => {
                              const selectedDate = parseDate(
                                estimatedTimeOfDelivery
                              )
                              return selectedDate
                                ? format(selectedDate, "PPP")
                                : estimatedTimeOfDelivery
                            })()
                          : "No shipment selected"}
                        <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                  </Popover>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="estimated-time-of-arrival"
                    className="text-xs font-medium text-foreground"
                  >
                    ETA - Destination
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild disabled={true}>
                      <Button
                        id="estimated-time-of-arrival"
                        variant="outline"
                        className={cn(
                          "h-9 w-full cursor-default justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-semibold text-zinc-100 disabled:opacity-100",
                          !estimatedTimeOfArrival && "text-zinc-500"
                        )}
                      >
                        {estimatedTimeOfArrival
                          ? (() => {
                              const selectedDate = parseDate(
                                estimatedTimeOfArrival
                              )
                              return selectedDate
                                ? format(selectedDate, "PPP")
                                : estimatedTimeOfArrival
                            })()
                          : "No shipment selected"}
                        <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                  </Popover>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="vessel-name"
                    className="text-xs font-medium text-foreground"
                  >
                    Vessel Name
                  </Label>
                  <Input
                    id="vessel-name"
                    placeholder="Selected shipment Vessel Name"
                    value={vesselName}
                    readOnly={true}
                    className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="voyage-no"
                    className="text-xs font-medium text-foreground"
                  >
                    Voyage No
                  </Label>
                  <Input
                    id="voyage-no"
                    placeholder="Selected shipment Voyage No"
                    value={voyageNo}
                    readOnly={true}
                    className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="origin-port"
                    className="text-xs font-medium text-foreground"
                  >
                    Origin Port
                  </Label>
                  <Input
                    id="origin-port"
                    placeholder="Selected shipment Origin Port"
                    value={originPort || origin}
                    readOnly={true}
                    className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="discharge-port"
                    className="text-xs font-medium text-foreground"
                  >
                    Discharge Port
                  </Label>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="edit-discharge-port"
                      checked={isDischargePortEditable}
                      onCheckedChange={(checked) => {
                        if (checked === true) {
                          setPendingEditField("discharge-port")
                          setEditAlertMessage(
                            "You are editing the discharge port. Select a SEA port from the list."
                          )
                          setEditAlertOpen(true)
                        } else {
                          setIsDischargePortEditable(false)
                        }
                      }}
                    />
                    <Label
                      htmlFor="edit-discharge-port"
                      className="text-xs font-normal"
                    >
                      Edit Discharge Port
                    </Label>
                  </div>
                  <Select
                    value={selectedDischargePort}
                    onValueChange={setDischargePort}
                    disabled={
                      !isDischargePortEditable ||
                      isLoadingDestinationCodes ||
                      isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="discharge-port"
                      className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100"
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading destination codes..."
                            : "Select discharge port"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                      {currentDischargePort &&
                        selectedDischargePort === currentDischargePort &&
                        !seaPortOptions.some(
                          (port) => port.code === currentDischargePort
                        ) && (
                          <SelectItem value={currentDischargePort}>
                            {currentDischargePort}
                          </SelectItem>
                        )}
                      {seaPortOptions.map((port) => (
                        <SelectItem key={port.id} value={port.code}>
                          {port.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isDestinationCodesError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load destination codes.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="final-place-of-delivery"
                    className="text-xs font-medium text-foreground"
                  >
                    Final Place of Delivery
                  </Label>
                  <Select
                    value={selectedFinalPlaceCode?.code ?? finalPlaceOfDelivery}
                    onValueChange={(value) => {
                      hasManuallyEditedFinalPlace.current = true
                      setFinalPlaceOfDelivery(value)
                    }}
                    disabled={
                      isLoadingDestinationCodes || isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="final-place-of-delivery"
                      className="h-9 w-full border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100"
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading destinations..."
                            : "Select final place of delivery"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {finalPlaceOfDelivery && !selectedFinalPlaceCode && (
                        <SelectItem value={finalPlaceOfDelivery}>
                          {finalPlaceOfDelivery}
                        </SelectItem>
                      )}
                      {finalPlaceOptions.map((port) => (
                        <SelectItem key={port.id} value={port.code}>
                          {port.code} - {port.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isDestinationCodesError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load destination codes.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="estimated-time-of-delivery"
                    className="text-xs font-medium text-foreground"
                  >
                    ETD - Colombo
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild disabled={true}>
                      <Button
                        id="estimated-time-of-delivery"
                        variant="outline"
                        className={cn(
                          "h-9 w-full cursor-default justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-semibold text-zinc-100 disabled:opacity-100",
                          !estimatedTimeOfDelivery && "text-zinc-500"
                        )}
                      >
                        {estimatedTimeOfDelivery
                          ? (() => {
                              const selectedDate = parseDate(
                                estimatedTimeOfDelivery
                              )
                              return selectedDate
                                ? format(selectedDate, "PPP")
                                : estimatedTimeOfDelivery
                            })()
                          : "No shipment selected"}
                        <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                  </Popover>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="actual-time-of-delivery"
                    className="text-xs font-medium text-foreground"
                  >
                    ETA Final Delivery Place
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild disabled={false}>
                      <Button
                        id="actual-time-of-delivery"
                        variant="outline"
                        className={cn(
                          "h-9 w-full justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-normal text-zinc-100 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500",
                          !actualTimeOfDelivery && "text-zinc-500"
                        )}
                      >
                        {actualTimeOfDelivery
                          ? (() => {
                              const parseDate = (
                                val: string
                              ): Date | undefined => {
                                if (!val) return undefined
                                let d = parse(
                                  val,
                                  "yyyy-MM-dd HH:mm:ss",
                                  new Date()
                                )
                                if (isValid(d)) return d
                                d = parse(val, "yyyy-MM-dd", new Date())
                                if (isValid(d)) return d
                                d = new Date(val)
                                if (isValid(d)) return d
                                return undefined
                              }
                              const selectedDate =
                                parseDate(actualTimeOfDelivery)
                              return selectedDate
                                ? format(selectedDate, "PPP")
                                : "Pick a date"
                            })()
                          : "Pick a date"}
                        <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={(() => {
                          const parseDate = (val: string): Date | undefined => {
                            if (!val) return undefined
                            let d = parse(
                              val,
                              "yyyy-MM-dd HH:mm:ss",
                              new Date()
                            )
                            if (isValid(d)) return d
                            d = parse(val, "yyyy-MM-dd", new Date())
                            if (isValid(d)) return d
                            d = new Date(val)
                            if (isValid(d)) return d
                            return undefined
                          }
                          return parseDate(actualTimeOfDelivery)
                        })()}
                        onSelect={(selectedDate) => {
                          if (selectedDate) {
                            setActualTimeOfDelivery(
                              format(selectedDate, "yyyy-MM-dd")
                            )
                          }
                        }}
                        captionLayout="dropdown"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </>
            )}
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="inland_location"
                className="text-xs font-medium text-foreground"
              >
                Inland Location
              </Label>
              <Input
                id="inland_location"
                placeholder="Enter Inland Location"
                value={inlandLocation}
                onChange={(e) => setInlandLocation(e.target.value)}
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div>
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Cargo Information
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Cargo measurements and destination details
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="no-of-pieces"
                className="text-xs font-medium text-foreground"
              >
                Total Freight Cost ($)
              </Label>
              <Input
                id="total-freight-cost"
                placeholder="Enter Total Freight Cost"
                value={total_freight_cost}
                onChange={(e) => setTotalFreightCost(e.target.value)}
                type="number"
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="total-carton-count"
                className="text-xs font-medium text-foreground"
              >
                Total Carton Count
              </Label>
              <Input
                id="total-carton-count"
                placeholder="Selected shipment Total Carton Count"
                value={noOfPieces}
                readOnly={true}
                className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="total-pieces-count"
                className="text-xs font-medium text-foreground"
              >
                Total Pieces Count
              </Label>
              <Input
                id="total-pieces-count"
                placeholder="Selected shipment Total Pieces Count"
                value={totalPiecesCount}
                readOnly={true}
                className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="gross-weight"
                className="text-xs font-medium text-foreground"
              >
                Total Gross Weight
              </Label>
              <Input
                id="gross-weight"
                placeholder="Selected shipment Total Gross Weight"
                value={grossWeight}
                readOnly={true}
                className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="total-volume"
                className="text-xs font-medium text-foreground"
              >
                Total Volume
              </Label>
              <Input
                id="total-volume"
                placeholder="Selected shipment Total Volume"
                value={chargeableWeight || cbm}
                readOnly={true}
                className="h-9 cursor-default rounded-md border-zinc-700 bg-[#0A0A0A] text-sm font-semibold text-zinc-100 opacity-100 placeholder:text-zinc-500 focus-visible:outline-none disabled:opacity-100"
              />
            </div>

            {/* <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="cbm"
                className="text-xs font-medium text-foreground"
              >
                Total Volume Weight
              </Label>
              <Input
                id="cbm"
                placeholder="Enter CBM"
                value={totals.total_cbm}
                readOnly
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div> */}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Additional Information
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Port, status and ETA details.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Remarks
                </Label>
                <Textarea
                  placeholder="Type your message here."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="min-h-25 resize-none rounded-md border-neutral-700 bg-[#0A0A0A] text-sm text-neutral-100 placeholder:text-neutral-600 focus-visible:border-neutral-500 focus-visible:ring-1 focus-visible:ring-neutral-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Additional Port Information
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Port, status and ETA details.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPort}
              className="h-8 gap-1.5 border-neutral-300 bg-white text-xs text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:hover:text-white"
            >
              <IconPlus size={13} />
              Add Port
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              {ports.map((port) => (
                <div
                  key={port.id}
                  className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto]"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor={`port-${port.id}`}
                      className="text-xs font-medium text-foreground"
                    >
                      Port
                    </Label>
                    <Input
                      id={`port-${port.id}`}
                      placeholder="Enter port name"
                      value={port.port}
                      onChange={(e) =>
                        updatePort(port.id, "port", e.target.value)
                      }
                      className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor={`port-status-${port.id}`}
                      className="text-xs font-medium text-foreground"
                    >
                      Status
                    </Label>
                    <Select
                      value={port.status}
                      onValueChange={(value) =>
                        updatePort(port.id, "status", value)
                      }
                    >
                      <SelectTrigger
                        id={`port-status-${port.id}`}
                        className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                      >
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                        <SelectItem value="ARRIVED">Arrived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor={`port-eta-${port.id}`}
                      className="text-xs font-medium text-foreground"
                    >
                      ETA
                    </Label>
                    <Input
                      id={`port-eta-${port.id}`}
                      type="datetime-local"
                      value={port.eta}
                      onChange={(e) =>
                        updatePort(port.id, "eta", e.target.value)
                      }
                      className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removePort(port.id)}
                    className="mb-0.5 h-9 w-9 shrink-0 border-neutral-300 bg-white text-destructive hover:bg-neutral-100 hover:text-red-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-red-400 dark:hover:bg-neutral-700 dark:hover:text-red-300"
                  >
                    <IconTrash size={15} />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
