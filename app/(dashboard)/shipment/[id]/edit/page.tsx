"use client"

import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"

import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { fetchFlights } from "@/lib/api/flights"
import { fetchGRNs } from "@/lib/api/goods_receive_notes"
import { fetchShipmentById, updateShipment } from "@/lib/api/shipments"
import { fetchVessels } from "@/lib/api/vessels"
import type { FLIGHT_LIST } from "@/modules/flights/types"
import type { VESSEL_LIST } from "@/modules/vessels/types"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { SHIPMENT } from "@/modules/shipment/types"
import GRNTable from "../../_components/GRNTable"
import { getUserType, isValidSealNumber } from "@/hooks/common-hooks"

type Mode = "" | "AIR" | "SEA"

const inferMode = (shipment: SHIPMENT): Mode => {
  if (shipment.flight_number || shipment.origin || shipment.destination) {
    return "AIR"
  }
  if (
    shipment.vessel_name ||
    shipment.origin_port ||
    shipment.discharge_port ||
    shipment.container_number
  ) {
    return "SEA"
  }
  return ""
}

const formatDestinationList = (
  value: string,
  destinationCodes: { code: string; name: string }[]
) =>
  value
    .split(", ")
    .map((destinationValue) => {
      const normalizedValue = destinationValue.trim().toLowerCase()
      const destinationCode = destinationCodes.find(
        (code) =>
          code.code.toLowerCase() === normalizedValue ||
          code.name.toLowerCase() === normalizedValue ||
          `${code.code} - ${code.name}`.toLowerCase() === normalizedValue ||
          normalizedValue.startsWith(`${code.code.toLowerCase()} - `)
      )

      return destinationCode
        ? `${destinationCode.code} - ${destinationCode.name}`
        : destinationValue
    })
    .join(", ")

const formatDestinationNames = (
  value: string,
  destinationCodes: { code: string; name: string }[]
) =>
  value
    .split(", ")
    .map((destinationValue) => {
      const normalizedValue = destinationValue.trim().toLowerCase()
      const destinationCode = destinationCodes.find(
        (code) =>
          code.code.toLowerCase() === normalizedValue ||
          code.name.toLowerCase() === normalizedValue ||
          `${code.code} - ${code.name}`.toLowerCase() === normalizedValue ||
          normalizedValue.startsWith(`${code.code.toLowerCase()} - `)
      )

      return destinationCode?.name ?? destinationValue
    })
    .join(", ")

function parseVesselList(response: unknown): VESSEL_LIST[] {
  if (Array.isArray(response)) return response as VESSEL_LIST[]
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as VESSEL_LIST[]
  }
  throw new Error("Invalid vessels response")
}

function parseFlightList(response: unknown): FLIGHT_LIST[] {
  if (Array.isArray(response)) return response as FLIGHT_LIST[]
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as FLIGHT_LIST[]
  }
  throw new Error("Invalid flights response")
}

export default function ShipmentEdit() {
  const userType = getUserType()
  const { id } = useParams<{ id: string }>()
  const router = useRouter()

  const {
    data: res,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["shipment", id],
    queryFn: () => fetchShipmentById(id),
    enabled: !!id,
  })

  const {
    data: destinationCodes = [],
    isLoading: isLoadingDestinationCodes,
    isError: isDestinationCodesError,
  } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })
  const {
    data: vessels = [],
    isLoading: isLoadingVessels,
    isError: isVesselsError,
  } = useQuery({
    queryKey: ["vessels"],
    queryFn: async () => parseVesselList(await fetchVessels()),
  })
  const {
    data: flights = [],
    isLoading: isLoadingFlights,
    isError: isFlightsError,
  } = useQuery({
    queryKey: ["flights"],
    queryFn: async () => parseFlightList(await fetchFlights()),
  })

  const [mode, setMode] = useState<Mode>("")
  const [isPending, setIsPending] = useState(false)
  const [isDestinationEditable, setIsDestinationEditable] = useState(false)
  const [isFinalPlaceEditable, setIsFinalPlaceEditable] = useState(false)
  const hasManuallyChangedGRNs = useRef(false)
  const [selectedGRNIds, setSelectedGRNIds] = useState<Set<number>>(new Set())

  const [formData, setFormData] = useState({
    vessel_name: "",
    status: "",
    voyage_number: "",
    origin_port: "",
    discharge_port: "",
    final_place_of_delivery: "",
    etd_colombo: "",
    eta_discharge_port: "",
    eta_final_delivery_place: "",
    flight_number: "",
    origin: "",
    destination: "",
    etd_origin: "",
    eta_destination: "",
    mbl_mawb_no: "",
    airline_shipping_line: "",
    container_number: "",
    container_size: "",
    final_seal_no: "",
  })

  const airDestinationCodes = destinationCodes.filter(
    (destinationCode) => destinationCode.type.toUpperCase() === "AIR"
  )
  const seaDestinationCodes = destinationCodes.filter(
    (destinationCode) => destinationCode.type.toUpperCase() === "SEA"
  )
  const normalizedDestination = formData.destination.trim().toLowerCase()
  const selectedDestinationCode = airDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedDestination ||
      destinationCode.name.toLowerCase() === normalizedDestination ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedDestination ||
      normalizedDestination.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const destinationSelectValue =
    selectedDestinationCode?.code ?? formData.destination
  const normalizedOrigin = formData.origin.trim().toLowerCase()
  const selectedOriginCode = airDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedOrigin ||
      destinationCode.name.toLowerCase() === normalizedOrigin ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedOrigin ||
      normalizedOrigin.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const originSelectValue =
    selectedOriginCode?.code ?? formData.origin
  const normalizedOriginPort = formData.origin_port.trim().toLowerCase()
  const selectedOriginPortCode = seaDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedOriginPort ||
      destinationCode.name.toLowerCase() === normalizedOriginPort ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedOriginPort ||
      normalizedOriginPort.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const originPortSelectValue =
    selectedOriginPortCode?.code ?? formData.origin_port
  const normalizedDischargePort = formData.discharge_port.trim().toLowerCase()
  const selectedDischargePortCode = seaDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedDischargePort ||
      destinationCode.name.toLowerCase() === normalizedDischargePort ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedDischargePort ||
      normalizedDischargePort.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const dischargePortSelectValue =
    selectedDischargePortCode?.code ?? formData.discharge_port
  const normalizedFinalPlace =
    formData.final_place_of_delivery.trim().toLowerCase()
  const selectedFinalPlaceCode = seaDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedFinalPlace ||
      destinationCode.name.toLowerCase() === normalizedFinalPlace ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedFinalPlace ||
      normalizedFinalPlace.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const finalPlaceSelectValue =
    selectedFinalPlaceCode?.code ?? formData.final_place_of_delivery

  // Populate form when API data is loaded
  useEffect(() => {
    if (res?.data) {
      const shipment = res.data as SHIPMENT

      setMode(inferMode(shipment))

      setFormData({
        vessel_name: shipment.vessel_name ?? "",
        status: shipment.status ?? "",
        voyage_number: shipment.voyage_number ?? "",
        origin_port: shipment.origin_port ?? "",
        discharge_port: shipment.discharge_port ?? "",
        final_place_of_delivery: shipment.final_place_of_delivery ?? "",
        etd_colombo: shipment.etd_colombo
          ? String(shipment.etd_colombo).slice(0, 10)
          : "",
        eta_discharge_port: shipment.eta_discharge_port
          ? String(shipment.eta_discharge_port).slice(0, 10)
          : "",
        eta_final_delivery_place: shipment.eta_final_delivery_place
          ? String(shipment.eta_final_delivery_place).slice(0, 10)
          : "",
        flight_number: shipment.flight_number ?? "",
        origin: shipment.origin ?? "",
        destination: shipment.destination ?? "",
        etd_origin: shipment.etd_origin
          ? String(shipment.etd_origin).slice(0, 10)
          : "",
        eta_destination: shipment.eta_destination
          ? String(shipment.eta_destination).slice(0, 10)
          : "",
        mbl_mawb_no: shipment.mbl_mawb_no ?? "",
        airline_shipping_line: shipment.airline_shipping_line ?? "",
        container_number: shipment.container_number ?? "",
        container_size: shipment.container_size ?? "",
        final_seal_no: shipment.final_seal_no ?? "",
      })

      const linkedIds = [
        ...((shipment as any).grns ?? []),
        ...((shipment as any).grn_details ?? []),
        ...((shipment as any).hbls ?? []),
      ].map((grn: any) => Number(grn.id))
      const existingIds = [
        ...linkedIds,
        ...((shipment as any).grn_ids ?? []).map((gId: number) => Number(gId)),
        ...((shipment as any).hbl_ids ?? []).map((hId: number) => Number(hId)),
      ].filter(
        (gId, index, ids) => Number.isFinite(gId) && ids.indexOf(gId) === index
      )

      setSelectedGRNIds(new Set(existingIds))
    }
  }, [res?.data])

  // Fetch GRNs for the currently selected mode
  const { data: grnsRes } = useQuery({
    queryKey: ["goods_receive_notes", mode],
    queryFn: () => fetchGRNs(undefined, mode),
    enabled: !!mode,
  })

  const allGRNs = useMemo(() => {
    return Array.isArray(grnsRes)
      ? grnsRes
      : Array.isArray(grnsRes?.data)
        ? grnsRes.data
        : []
  }, [grnsRes])

  const linkedGRNs = useMemo(() => {
    const shipment = res?.data as any
    const rawLinked = (shipment?.grns ??
      shipment?.grn_details ??
      shipment?.hbls ??
      []) as any[]
    return rawLinked.map((item: any) => {
      const fullGRN = allGRNs.find((g: any) => Number(g.id) === Number(item.id))
      return fullGRN ? { ...item, ...fullGRN } : item
    })
  }, [res?.data, allGRNs])

  const availableGRNs = useMemo(() => {
    return allGRNs.filter((grn: any) => {
      if (!mode) return false
      const statusLower = grn.status?.toLowerCase()
      if (statusLower !== "completed") return false

      const packingLists = grn.packing_lists ?? []
      if (packingLists.length === 0) return true

      if (mode === "AIR") {
        return packingLists.some(
          (pl: any) => pl.shipping_mode?.toUpperCase() === "AIR"
        )
      }

      if (mode === "SEA") {
        return packingLists.some((pl: any) => {
          const sm = pl.shipping_mode?.toUpperCase()
          return sm === "SEA" || sm === "LCL" || sm === "FCL"
        })
      }

      return true
    })
  }, [allGRNs, mode])

  const grns = useMemo(() => {
    const merged = [...linkedGRNs]
    availableGRNs.forEach((grn: any) => {
      if (
        !merged.some(
          (linkedGrn: any) => Number(linkedGrn.id) === Number(grn.id)
        )
      ) {
        merged.push(grn)
      }
    })
    return merged
  }, [linkedGRNs, availableGRNs])

  // Auto-fill destination and final_place_of_delivery from selected GRN ship_to
  useEffect(() => {
    if (selectedGRNIds.size === 0) {
      return
    }

    const selectedGrns = grns.filter((g: any) => selectedGRNIds.has(g.id))
    const shipTos: string[] = []
    selectedGrns.forEach((g: any) => {
      ;(g.packing_lists ?? []).forEach((pl: any) => {
        if (pl.ship_to && !shipTos.includes(pl.ship_to)) {
          shipTos.push(pl.ship_to)
        }
      })
    })

    if (shipTos.length > 0) {
      const autoDestination = shipTos.join(", ")
      setFormData((prev) => ({
        ...prev,
        ...(!isDestinationEditable
          ? { destination: autoDestination }
          : {}),
        ...(!hasManuallyChangedGRNs.current || isFinalPlaceEditable
          ? {}
          : { final_place_of_delivery: autoDestination }),
      }))
    }
  }, [
    selectedGRNIds,
    grns,
    isDestinationEditable,
    isFinalPlaceEditable,
  ])

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleModeChange = (v: Mode) => {
    hasManuallyChangedGRNs.current = true
    setMode(v)
    setSelectedGRNIds(new Set())
  }

  const toggleGrnRow = (id: number) => {
    setSelectedGRNIds((prev) => {
      // Allow unselecting
      if (prev.has(id)) {
        hasManuallyChangedGRNs.current = true
        const next = new Set(prev)
        next.delete(id)
        return next
      }

      // Check existing selected GRNs' ship_to places
      const selectedGrns = grns.filter((g: any) => prev.has(g.id))
      const activeShipTos: string[] = []
      selectedGrns.forEach((g: any) => {
        ;(g.packing_lists ?? []).forEach((pl: any) => {
          if (
            pl.ship_to &&
            pl.ship_to.trim() &&
            !activeShipTos.includes(pl.ship_to.trim())
          ) {
            activeShipTos.push(pl.ship_to.trim())
          }
        })
      })

      if (activeShipTos.length > 0) {
        const candidateGrn = grns.find((g: any) => g.id === id)
        const candidateShipTos: string[] = []
        ;(candidateGrn?.packing_lists ?? []).forEach((pl: any) => {
          if (
            pl.ship_to &&
            pl.ship_to.trim() &&
            !candidateShipTos.includes(pl.ship_to.trim())
          ) {
            candidateShipTos.push(pl.ship_to.trim())
          }
        })

        const isMatch = candidateShipTos.some((st) =>
          activeShipTos.some((ast) => ast.toLowerCase() === st.toLowerCase())
        )

        if (!isMatch) {
          toast.error(
            `Cannot select GRN #${id}: Ship To place (${
              candidateShipTos.join(", ") || "N/A"
            }) does not match selected GRN Ship To (${activeShipTos.join(
              ", "
            )}).`
          )
          return prev
        }
      }

      hasManuallyChangedGRNs.current = true
      return new Set([...prev, id])
    })
  }

  const handleSave = async () => {
    if (!res?.data) return
    if (
      mode === "SEA" &&
      formData.container_number &&
      !isValidSealNumber(formData.container_number)
    ) {
      toast.error(
        "Container Number must be 4 letters followed by 7 numbers, with no spaces or special characters."
      )
      return
    }

    setIsPending(true)
    try {
      const selectedIds = Array.from(selectedGRNIds)
      const basePayload = {
        created_by: (res.data as SHIPMENT & { created_by: string }).created_by,
        status: formData.status || "",
        mbl_mawb_no: formData.mbl_mawb_no || null,
        airline_shipping_line: formData.airline_shipping_line || null,
        grn_ids: selectedIds,
        hbl_ids: selectedIds,
      }

      const payload =
        mode === "AIR"
          ? {
              ...basePayload,
              vessel_name: null,
              voyage_number: null,
              origin_port: null,
              discharge_port: null,
              final_place_of_delivery: null,
              etd_colombo: null,
              eta_discharge_port: null,
              eta_final_delivery_place: null,
              container_number: null,
              container_size: null,
              final_seal_no: null,
              flight_number: formData.flight_number || null,
              origin: formData.origin || null,
              destination: formData.destination || null,
              etd_origin: formData.etd_origin || null,
              eta_destination: formData.eta_destination || null,
            }
          : {
              ...basePayload,
              vessel_name: formData.vessel_name || null,
              voyage_number: formData.voyage_number || null,
              origin_port: formData.origin_port || null,
              discharge_port: formData.discharge_port || null,
              final_place_of_delivery: formData.final_place_of_delivery || null,
              etd_colombo: formData.etd_colombo || null,
              eta_discharge_port: formData.eta_discharge_port || null,
              eta_final_delivery_place:
                formData.eta_final_delivery_place || null,
              container_number: formData.container_number || null,
              container_size: formData.container_size || null,
              final_seal_no: formData.final_seal_no || null,
              flight_number: null,
              origin: null,
              destination: null,
              etd_origin: null,
              eta_destination: null,
            }

      await updateShipment(id, payload)
      toast.success("Shipment updated successfully.")
      router.push(`/shipment`)
    } catch (error) {
      console.error("Failed to update shipment:", error)
      toast.error("Unable to update the shipment. Please try again.")
    } finally {
      setIsPending(false)
    }
  }

  const handleCancel = () => {
    router.push(`/shipment`)
  }

  if (isLoading) {
    return <div>Loading…</div>
  }

  if (isError || !res?.data) {
    return (
      <div className="p-6 text-red-500">
        Error loading shipment details. Please try again.
      </div>
    )
  }

  const inputClass =
    "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Shipment #${id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/" },
          { title: "Shipment", href: "/shipment" },
        ]}
      />

      <div className="mx-auto w-full space-y-5">
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            className="rounded-md"
            onClick={handleCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            className="rounded-md"
            disabled={isPending || !mode}
            onClick={handleSave}
          >
            {isPending ? "Saving…" : "Save"}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5">
          <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                Shipment Details
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Choose a mode to reveal the relevant fields
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="mode"
                    className="text-xs font-medium text-foreground"
                  >
                    Mode
                  </Label>
                  <Select value={mode} onValueChange={handleModeChange}>
                    <SelectTrigger
                      id="mode"
                      className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 focus:ring-1 focus:ring-zinc-500"
                    >
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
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
                  <Label
                    htmlFor="status"
                    className="text-xs font-medium text-foreground"
                  >
                    Status
                  </Label>
                  <Select
                    value={formData.status}
                    onValueChange={(val) => handleChange("status", val)}
                  >
                    <SelectTrigger
                      id="status"
                      className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 focus:ring-1 focus:ring-zinc-500"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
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
                    placeholder="Enter MBL / MAWB No"
                    value={formData.mbl_mawb_no}
                    onChange={(e) =>
                      handleChange("mbl_mawb_no", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {mode === "AIR" && (
            <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-zinc-100">
                  Air Information
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Flight and routing details
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="airline"
                    className="text-xs font-medium text-foreground"
                  >
                    Airline
                  </Label>
                  <Select
                    value={formData.airline_shipping_line}
                    onValueChange={(value) =>
                      handleChange("airline_shipping_line", value)
                    }
                    disabled={
                      isLoadingFlights ||
                      isFlightsError ||
                      flights.length === 0
                    }
                  >
                    <SelectTrigger
                      id="airline"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingFlights
                            ? "Loading airlines..."
                            : flights.length === 0 && !isFlightsError
                              ? "No airlines available"
                              : "Select airline"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.airline_shipping_line &&
                        !flights.some(
                          (flight) =>
                            flight.airline ===
                            formData.airline_shipping_line
                        ) &&
                        !isLoadingFlights && (
                          <SelectItem
                            value={formData.airline_shipping_line}
                          >
                            {formData.airline_shipping_line}
                          </SelectItem>
                        )}
                      {[...new Set(flights.map((flight) => flight.airline))].map(
                        (airline) => (
                          <SelectItem key={airline} value={airline}>
                            {airline}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  {isFlightsError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load flights.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="flight-number"
                    className="text-xs font-medium text-foreground"
                  >
                    Flight Number
                  </Label>
                  <Select
                    value={formData.flight_number}
                    onValueChange={(value) =>
                      handleChange("flight_number", value)
                    }
                    disabled={
                      isLoadingFlights ||
                      isFlightsError ||
                      flights.length === 0
                    }
                  >
                    <SelectTrigger
                      id="flight-number"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingFlights
                            ? "Loading flight numbers..."
                            : flights.length === 0 && !isFlightsError
                              ? "No flight numbers available"
                              : "Select flight number"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.flight_number &&
                        !flights.some(
                          (flight) =>
                            flight.flight_number === formData.flight_number
                        ) &&
                        !isLoadingFlights && (
                          <SelectItem value={formData.flight_number}>
                            {formData.flight_number}
                          </SelectItem>
                        )}
                      {flights.map((flight) => (
                        <SelectItem
                          key={flight.id}
                          value={flight.flight_number}
                        >
                          {flight.flight_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isFlightsError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load flights.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="origin"
                    className="text-xs font-medium text-foreground"
                  >
                    Origin
                  </Label>
                  <Select
                    value={originSelectValue}
                    onValueChange={(value) => handleChange("origin", value)}
                    disabled={
                      isLoadingDestinationCodes || isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="origin"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading origins..."
                            : "Select origin"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.origin &&
                        !selectedOriginCode &&
                        !isLoadingDestinationCodes && (
                          <SelectItem value={formData.origin}>
                            {formatDestinationNames(
                              formData.origin,
                              destinationCodes
                            )}
                          </SelectItem>
                        )}
                      {airDestinationCodes.map((destinationCode) => (
                        <SelectItem
                          key={destinationCode.id}
                          value={destinationCode.code}
                        >
                          {destinationCode.name}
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
                    htmlFor="destination"
                    className="text-xs font-medium text-foreground"
                  >
                    Destination
                  </Label>
                  <Select
                    value={destinationSelectValue}
                    onValueChange={(value) =>
                      handleChange("destination", value)
                    }
                    disabled={
                      userType !== "admin" ||
                      !isDestinationEditable ||
                      isLoadingDestinationCodes ||
                      isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="destination"
                      className={`${inputClass} border-zinc-700 bg-[#0A0A0A] font-medium text-zinc-100 w-full ${userType === "admin" && isDestinationEditable ? "" : "cursor-not-allowed opacity-100"}`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading destinations..."
                            : "Select destination"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.destination &&
                        !selectedDestinationCode &&
                        !isLoadingDestinationCodes && (
                          <SelectItem value={formData.destination}>
                            {formatDestinationList(
                              formData.destination,
                              destinationCodes
                            )}
                          </SelectItem>
                        )}
                      {airDestinationCodes.map((destinationCode) => (
                        <SelectItem
                          key={destinationCode.id}
                          value={destinationCode.code}
                        >
                          {destinationCode.code} - {destinationCode.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isDestinationCodesError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load destination codes.
                    </p>
                  )}
                  {userType === "admin" && (
                    <Label
                      htmlFor="edit-destination"
                      className="flex items-center gap-2 text-xs text-zinc-400"
                    >
                      <Checkbox
                        id="edit-destination"
                        checked={isDestinationEditable}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            if (
                              window.confirm(
                                "This value is automatically populated from the selected GRNs. Are you sure you want to edit it?"
                              )
                            ) {
                              setIsDestinationEditable(true)
                            }
                            return
                          }

                          setIsDestinationEditable(false)
                        }}
                      />
                      Allow editing destination
                    </Label>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="etd-origin"
                    className="text-xs font-medium text-foreground"
                  >
                    ETD Origin
                  </Label>
                  <Input
                    id="etd-origin"
                    type="date"
                    value={formData.etd_origin}
                    onChange={(e) => handleChange("etd_origin", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="eta-destination"
                    className="text-xs font-medium text-foreground"
                  >
                    ETA Destination
                  </Label>
                  <Input
                    id="eta-destination"
                    type="date"
                    value={formData.eta_destination}
                    onChange={(e) =>
                      handleChange("eta_destination", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {mode === "SEA" && (
            <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-zinc-100">
                  Vessel Information
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Vessel, container and routing details
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="shipping-line"
                    className="text-xs font-medium text-foreground"
                  >
                    Shipping Line
                  </Label>
                  <Select
                    value={formData.airline_shipping_line}
                    onValueChange={(value) =>
                      handleChange("airline_shipping_line", value)
                    }
                    disabled={
                      isLoadingVessels ||
                      isVesselsError ||
                      vessels.length === 0
                    }
                  >
                    <SelectTrigger
                      id="shipping-line"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingVessels
                            ? "Loading shipping lines..."
                            : vessels.length === 0 && !isVesselsError
                              ? "No shipping lines available"
                              : "Select shipping line"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {vessels.map((vessel) => {
                        const vesselCodeName = `${vessel.code} - ${vessel.name}`
                        return (
                          <SelectItem
                            key={vessel.id}
                            value={vesselCodeName}
                          >
                            {vessel.local_agent}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                  {isVesselsError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load vessels.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="vessel-name"
                    className="text-xs font-medium text-foreground"
                  >
                    Vessel Name
                  </Label>
                  <Select
                    value={formData.vessel_name}
                    onValueChange={(value) =>
                      handleChange("vessel_name", value)
                    }
                    disabled={
                      isLoadingVessels ||
                      isVesselsError ||
                      vessels.length === 0
                    }
                  >
                    <SelectTrigger
                      id="vessel-name"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingVessels
                            ? "Loading vessels..."
                            : vessels.length === 0 && !isVesselsError
                              ? "No vessels available"
                              : "Select vessel"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.vessel_name &&
                        !vessels.some(
                          (vessel) =>
                            `${vessel.code} - ${vessel.name}` ===
                            formData.vessel_name
                        ) &&
                        !isLoadingVessels && (
                          <SelectItem value={formData.vessel_name}>
                            {formData.vessel_name}
                          </SelectItem>
                        )}
                      {vessels.map((vessel) => {
                        const vesselCodeName = `${vessel.code} - ${vessel.name}`
                        return (
                          <SelectItem
                            key={vessel.id}
                            value={vesselCodeName}
                          >
                            {vessel.name}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                  {isVesselsError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load vessels.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="voyage-number"
                    className="text-xs font-medium text-foreground"
                  >
                    Voyage Number
                  </Label>
                  <Input
                    id="voyage-number"
                    placeholder="Enter Voyage Number"
                    value={formData.voyage_number}
                    onChange={(e) =>
                      handleChange("voyage_number", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="origin-port"
                    className="text-xs font-medium text-foreground"
                  >
                    Origin Port
                  </Label>
                  <Select
                    value={originPortSelectValue}
                    onValueChange={(value) =>
                      handleChange("origin_port", value)
                    }
                    disabled={
                      isLoadingDestinationCodes || isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="origin-port"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading origin ports..."
                            : "Select origin port"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.origin_port &&
                        !selectedOriginPortCode &&
                        !isLoadingDestinationCodes && (
                          <SelectItem value={formData.origin_port}>
                            {formatDestinationNames(
                              formData.origin_port,
                              destinationCodes
                            )}
                          </SelectItem>
                        )}
                      {seaDestinationCodes.map((destinationCode) => (
                        <SelectItem
                          key={destinationCode.id}
                          value={destinationCode.code}
                        >
                          {destinationCode.name}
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
                    htmlFor="discharge-port"
                    className="text-xs font-medium text-foreground"
                  >
                    Discharge Port
                  </Label>
                  <Select
                    value={dischargePortSelectValue}
                    onValueChange={(value) =>
                      handleChange("discharge_port", value)
                    }
                    disabled={
                      isLoadingDestinationCodes || isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="discharge-port"
                      className={`${inputClass} w-full`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading discharge ports..."
                            : "Select discharge port"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.discharge_port &&
                        !selectedDischargePortCode &&
                        !isLoadingDestinationCodes && (
                          <SelectItem value={formData.discharge_port}>
                            {formatDestinationNames(
                              formData.discharge_port,
                              destinationCodes
                            )}
                          </SelectItem>
                        )}
                      {seaDestinationCodes.map((destinationCode) => (
                        <SelectItem
                          key={destinationCode.id}
                          value={destinationCode.code}
                        >
                          {destinationCode.name}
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
                    value={finalPlaceSelectValue}
                    onValueChange={(value) =>
                      handleChange("final_place_of_delivery", value)
                    }
                    disabled={
                      userType !== "admin" ||
                      !isFinalPlaceEditable ||
                      isLoadingDestinationCodes ||
                      isDestinationCodesError
                    }
                  >
                    <SelectTrigger
                      id="final-place-of-delivery"
                      className={`${inputClass} w-full font-medium text-zinc-100 ${userType === "admin" && isFinalPlaceEditable ? "" : "cursor-not-allowed opacity-100"}`}
                    >
                      <SelectValue
                        placeholder={
                          isLoadingDestinationCodes
                            ? "Loading destinations..."
                            : "Select destination"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                      {formData.final_place_of_delivery &&
                        !selectedFinalPlaceCode &&
                        !isLoadingDestinationCodes && (
                          <SelectItem value={formData.final_place_of_delivery}>
                            {formatDestinationList(
                              formData.final_place_of_delivery,
                              seaDestinationCodes
                            )}
                          </SelectItem>
                        )}
                      {seaDestinationCodes.map((destinationCode) => (
                        <SelectItem
                          key={destinationCode.id}
                          value={destinationCode.code}
                        >
                          {destinationCode.code} - {destinationCode.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isDestinationCodesError && (
                    <p role="alert" className="text-xs text-destructive">
                      Failed to load destination codes.
                    </p>
                  )}
                  {userType === "admin" && (
                    <Label
                      htmlFor="edit-final-place-of-delivery"
                      className="flex items-center gap-2 text-xs text-zinc-400"
                    >
                      <Checkbox
                        id="edit-final-place-of-delivery"
                        checked={isFinalPlaceEditable}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            if (
                              window.confirm(
                                "This value is automatically populated from the selected GRNs. Are you sure you want to edit it?"
                              )
                            ) {
                              setIsFinalPlaceEditable(true)
                            }
                            return
                          }

                          setIsFinalPlaceEditable(false)
                        }}
                      />
                      Allow editing final place of delivery
                    </Label>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="etd-colombo"
                    className="text-xs font-medium text-foreground"
                  >
                    ETD Colombo
                  </Label>
                  <Input
                    id="etd-colombo"
                    type="date"
                    value={formData.etd_colombo}
                    onChange={(e) =>
                      handleChange("etd_colombo", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="eta-discharge-port"
                    className="text-xs font-medium text-foreground"
                  >
                    ETA Discharge Port
                  </Label>
                  <Input
                    id="eta-discharge-port"
                    type="date"
                    value={formData.eta_discharge_port}
                    onChange={(e) =>
                      handleChange("eta_discharge_port", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="eta-final-delivery-place"
                    className="text-xs font-medium text-foreground"
                  >
                    ETA Final Delivery Place
                  </Label>
                  <Input
                    id="eta-final-delivery-place"
                    type="date"
                    value={formData.eta_final_delivery_place}
                    onChange={(e) =>
                      handleChange("eta_final_delivery_place", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="container-number"
                    className="text-xs font-medium text-foreground"
                  >
                    Container Number
                  </Label>
                  <Input
                    id="container-number"
                    placeholder="ABCD1234567"
                    maxLength={11}
                    value={formData.container_number}
                    onChange={(e) =>
                      handleChange("container_number", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="container-size"
                    className="text-xs font-medium text-foreground"
                  >
                    Container Size
                  </Label>
                  <Input
                    id="container-size"
                    placeholder="e.g. 40HC"
                    value={formData.container_size}
                    onChange={(e) =>
                      handleChange("container_size", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="final-seal-no"
                    className="text-xs font-medium text-foreground"
                  >
                    Final Seal No
                  </Label>
                  <Input
                    id="final-seal-no"
                    placeholder="Enter Final Seal No"
                    value={formData.final_seal_no}
                    onChange={(e) =>
                      handleChange("final_seal_no", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                GRN Information
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Select GRN records to associate with this shipment
              </p>
            </div>

            {!mode ? (
              <p className="text-xs text-zinc-500">
                Select a mode to load GRN records.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-md border border-neutral-700">
                <GRNTable
                  grns={grns}
                  selectedIds={selectedGRNIds}
                  onToggle={toggleGrnRow}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
