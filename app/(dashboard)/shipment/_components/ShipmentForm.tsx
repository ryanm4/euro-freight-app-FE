"use client"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getUserType, isValidSealNumber } from "@/hooks/common-hooks"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { fetchFlights } from "@/lib/api/flights"
import { fetchVessels } from "@/lib/api/vessels"
import type { FLIGHT_LIST } from "@/modules/flights/types"
import type { VESSEL_LIST } from "@/modules/vessels/types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { fetchGRNs } from "@/lib/api/goods_receive_notes"
import { createShipment } from "@/lib/api/shipments"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import GRNTable from "./GRNTable"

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

function formatDestinationList(
  value: string,
  destinationCodes: { code: string; name: string }[]
) {
  return value
    .split(", ")
    .map((destinationValue) => {
      const normalizedValue = destinationValue.trim().toLowerCase()
      const match = destinationCodes.find(
        (destinationCode) =>
          destinationCode.code.toLowerCase() === normalizedValue ||
          destinationCode.name.toLowerCase() === normalizedValue ||
          `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
            normalizedValue ||
          normalizedValue.startsWith(`${destinationCode.code.toLowerCase()} - `)
      )

      return match ? `${match.code} - ${match.name}` : destinationValue
    })
    .join(", ")
}

function formatDestinationNames(
  value: string,
  destinationCodes: { code: string; name: string }[]
) {
  return value
    .split(", ")
    .map((destinationValue) => {
      const normalizedValue = destinationValue.trim().toLowerCase()
      const match = destinationCodes.find(
        (destinationCode) =>
          destinationCode.code.toLowerCase() === normalizedValue ||
          destinationCode.name.toLowerCase() === normalizedValue ||
          `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
            normalizedValue ||
          normalizedValue.startsWith(`${destinationCode.code.toLowerCase()} - `)
      )

      return match?.name ?? destinationValue
    })
    .join(", ")
}

export default function ShipmentForm() {
  const router = useRouter()
  const userType = getUserType()

  const [mode, setMode] = useState("") // "AIR" | "SEA"
  const [status, setStatus] = useState("draft")
  const [isSaving, setIsSaving] = useState(false)
  const [selectedGRNIds, setSelectedGRNIds] = useState<Set<number>>(new Set())

  // Common
  const [mblMawbNo, setMblMawbNo] = useState("")
  const [airlineShippingLine, setAirlineShippingLine] = useState("")

  // Sea-specific
  const [vesselName, setVesselName] = useState("")
  const [voyageNumber, setVoyageNumber] = useState("")
  const [originPort, setOriginPort] = useState("")
  const [dischargePort, setDischargePort] = useState("")
  const [finalPlaceOfDelivery, setFinalPlaceOfDelivery] = useState("")
  const [isFinalPlaceEditable, setIsFinalPlaceEditable] = useState(false)
  const [etdColombo, setEtdColombo] = useState("")
  const [etaDischargePort, setEtaDischargePort] = useState("")
  const [etaFinalDeliveryPlace, setEtaFinalDeliveryPlace] = useState("")
  const [containerNumber, setContainerNumber] = useState("")
  const [containerSize, setContainerSize] = useState("")
  const [finalSealNo, setFinalSealNo] = useState("")

  // Air-specific
  const [flightNumber, setFlightNumber] = useState("")
  const [origin, setOrigin] = useState("")
  const [destination, setDestination] = useState("")
  const [isDestinationEditable, setIsDestinationEditable] = useState(false)
  const [etdOrigin, setEtdOrigin] = useState("")
  const [etaDestination, setEtaDestination] = useState("")

  const {
    data: destinationCodes = [],
    isLoading: isLoadingDestinationCodes,
    isError: isDestinationCodesError,
  } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })
  const availableDestinationCodes = destinationCodes.filter(
    (destinationCode) => destinationCode.type.toUpperCase() === mode
  )
  const normalizedDestination = destination.trim().toLowerCase()
  const selectedDestinationCode = availableDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedDestination ||
      destinationCode.name.toLowerCase() === normalizedDestination ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedDestination ||
      normalizedDestination.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const destinationSelectValue = selectedDestinationCode?.code ?? destination
  const normalizedOrigin = origin.trim().toLowerCase()
  const selectedOriginCode = availableDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedOrigin ||
      destinationCode.name.toLowerCase() === normalizedOrigin ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedOrigin ||
      normalizedOrigin.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const originSelectValue = selectedOriginCode?.code ?? origin
  const normalizedFinalPlaceOfDelivery =
    finalPlaceOfDelivery.trim().toLowerCase()
  const selectedFinalPlaceCode = availableDestinationCodes.find(
    (destinationCode) =>
      destinationCode.code.toLowerCase() === normalizedFinalPlaceOfDelivery ||
      destinationCode.name.toLowerCase() === normalizedFinalPlaceOfDelivery ||
      `${destinationCode.code} - ${destinationCode.name}`.toLowerCase() ===
        normalizedFinalPlaceOfDelivery ||
      normalizedFinalPlaceOfDelivery.startsWith(
        `${destinationCode.code.toLowerCase()} - `
      )
  )
  const finalPlaceOfDeliverySelectValue =
    selectedFinalPlaceCode?.code ?? finalPlaceOfDelivery
  const normalizedOriginPort = originPort.trim().toLowerCase()
  const selectedOriginPortCode = availableDestinationCodes.find(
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
    selectedOriginPortCode?.code ?? originPort
  const normalizedDischargePort = dischargePort.trim().toLowerCase()
  const selectedDischargePortCode = availableDestinationCodes.find(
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
    selectedDischargePortCode?.code ?? dischargePort

  // Fetch GRNs based on completed status and mode query parameter
  const { data: grnsRes } = useQuery({
    queryKey: ["goods_receive_notes", "completed", mode],
    queryFn: () => fetchGRNs("completed", mode),
    enabled: !!mode,
  })

  const {
    data: vessels = [],
    isLoading: isLoadingVessels,
    isError: isVesselsError,
    error: vesselsError,
  } = useQuery({
    queryKey: ["vessels"],
    queryFn: async () => parseVesselList(await fetchVessels()),
  })

  const {
    data: flights = [],
    isLoading: isLoadingFlights,
    isError: isFlightsError,
    error: flightsError,
  } = useQuery({
    queryKey: ["flights"],
    queryFn: async () => parseFlightList(await fetchFlights()),
  })

  const rawGrns = Array.isArray(grnsRes)
    ? grnsRes
    : Array.isArray(grnsRes?.data)
      ? grnsRes.data
      : []

  // Filter GRNs based on completed status and selected mode (AIR vs SEA/LCL/FCL)
  const grns = rawGrns.filter((grn: any) => {
    if (!mode) return false

    // Filter to show only completed status GRNs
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

  // Auto-fill destination / final place of delivery from selected GRN packing_lists ship_to
  useEffect(() => {
    if (selectedGRNIds.size === 0) {
      setDestination("")
      setFinalPlaceOfDelivery("")
      setIsDestinationEditable(false)
      setIsFinalPlaceEditable(false)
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

    const autoDestination = shipTos.join(", ")
    if (!isDestinationEditable) {
      setDestination(autoDestination)
    }
    if (!isFinalPlaceEditable) {
      setFinalPlaceOfDelivery(autoDestination)
    }
  }, [selectedGRNIds, grns, isDestinationEditable, isFinalPlaceEditable])

  const toggleGrnRow = (id: number) => {
    setSelectedGRNIds((prev) => {
      // Allow unselecting
      if (prev.has(id)) {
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

      return new Set([...prev, id])
    })
  }

  const handleModeChange = (v: string) => {
    setMode(v)
    setSelectedGRNIds(new Set())
  }

  const handleSave = async () => {
    const requiredFields =
      mode === "AIR"
        ? [
            ["MBL / MAWB No", mblMawbNo],
            ["Airline", airlineShippingLine],
            ["Flight Number", flightNumber],
            ["Origin", origin],
            ["Destination", destination],
            ["ETD Origin", etdOrigin],
            ["ETA Destination", etaDestination],
          ]
        : mode === "SEA"
          ? [
              ["MBL / MAWB No", mblMawbNo],
              ["Shipping Line", airlineShippingLine],
              ["Vessel Name", vesselName],
              ["Voyage Number", voyageNumber],
              ["Origin Port", originPort],
              ["Discharge Port", dischargePort],
              ["Destination", finalPlaceOfDelivery],
              ["ETD Colombo", etdColombo],
              ["ETA Discharge Port", etaDischargePort],
              ["ETA Final Delivery Place", etaFinalDeliveryPlace],
              ["Container Number", containerNumber],
              ["Container Size", containerSize],
              ["Final Seal No", finalSealNo],
            ]
          : []

    if (!mode) {
      toast.error("Please select a shipment mode.")
      return
    }

    const missingFields = requiredFields
      .filter(([, value]) => !value.trim())
      .map(([label]) => label)

    if (!status.trim()) missingFields.push("Status")
    if (selectedGRNIds.size === 0) missingFields.push("at least one GRN")

    if (missingFields.length > 0) {
      toast.error(`Please complete the required fields: ${missingFields.join(", ")}.`)
      return
    }

    if (
      mode === "SEA" &&
      !isValidSealNumber(containerNumber)
    ) {
      toast.error(
        "Container Number must be 4 letters followed by 7 numbers, with no spaces or special characters."
      )
      return
    }

    setIsSaving(true)
    try {
      const selectedIds = Array.from(selectedGRNIds)
      const basePayload = {
        status,
        mbl_mawb_no: mblMawbNo || null,
        airline_shipping_line: airlineShippingLine || null,
        created_by: "admin",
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
              flight_number: flightNumber || null,
              origin: origin || null,
              destination: destination || null,
              etd_origin: etdOrigin || null,
              eta_destination: etaDestination || null,
            }
          : {
              ...basePayload,
              vessel_name: vesselName || null,
              voyage_number: voyageNumber || null,
              origin_port: originPort || null,
              discharge_port: dischargePort || null,
              final_place_of_delivery: finalPlaceOfDelivery || null,
              etd_colombo: etdColombo || null,
              eta_discharge_port: etaDischargePort || null,
              eta_final_delivery_place: etaFinalDeliveryPlace || null,
              container_number: containerNumber || null,
              container_size: containerSize || null,
              final_seal_no: finalSealNo || null,
              flight_number: null,
              origin: null,
              destination: null,
              etd_origin: null,
              eta_destination: null,
            }

      await createShipment(payload)
      toast.success("Shipment created successfully.")
      router.push("/shipment")
    } catch (err) {
      console.error(err)
      toast.error("Unable to create the shipment. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const inputClass =
    "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

  return (
    <div className="mx-auto space-y-5">
      <div className="flex justify-end gap-3">
        <Button
          variant={"outline"}
          className="rounded-md"
          onClick={() => router.push("/shipment")}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          className="rounded-md"
          disabled={isSaving || !mode}
          onClick={handleSave}
        >
          {isSaving ? "Saving…" : "Save"}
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
                <Select value={status} onValueChange={setStatus}>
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
                  value={mblMawbNo}
                  onChange={(e) => setMblMawbNo(e.target.value)}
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
                  value={airlineShippingLine}
                  onValueChange={setAirlineShippingLine}
                  disabled={
                    isLoadingFlights || isFlightsError || flights.length === 0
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
                    {[...new Set(flights.map((flight) => flight.airline))].map(
                      (airline) => (
                        <SelectItem key={airline} value={airline}>
                          {airline}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="flight-number"
                  className="text-xs font-medium text-foreground"
                >
                  Flight Number
                </Label>
                <Select
                  value={flightNumber}
                  onValueChange={setFlightNumber}
                  disabled={
                    isLoadingFlights || isFlightsError || flights.length === 0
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
                    {flightsError instanceof Error
                      ? flightsError.message
                      : "Failed to load flights."}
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
                  onValueChange={setOrigin}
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
                    {origin &&
                      !selectedOriginCode &&
                      !isLoadingDestinationCodes && (
                        <SelectItem value={origin}>
                          {formatDestinationNames(origin, destinationCodes)}
                        </SelectItem>
                      )}
                    {availableDestinationCodes.map((destinationCode) => (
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
                  onValueChange={setDestination}
                  disabled={
                    userType !== "admin" ||
                    !isDestinationEditable ||
                    isLoadingDestinationCodes ||
                    isDestinationCodesError
                  }
                >
                  <SelectTrigger
                    id="destination"
                    className={`${inputClass} font-medium text-zinc-100 w-full ${userType === "admin" && isDestinationEditable ? "" : "cursor-not-allowed opacity-100"}`}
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
                    {destination &&
                      !selectedDestinationCode &&
                      !isLoadingDestinationCodes && (
                        <SelectItem value={destination}>
                          {formatDestinationList(destination, destinationCodes)}
                        </SelectItem>
                      )}
                    {availableDestinationCodes.map((destinationCode) => (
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
                  value={etdOrigin}
                  onChange={(e) => setEtdOrigin(e.target.value)}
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
                  value={etaDestination}
                  onChange={(e) => setEtaDestination(e.target.value)}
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
                  value={airlineShippingLine}
                  onValueChange={setAirlineShippingLine}
                  disabled={
                    isLoadingVessels || isVesselsError || vessels.length === 0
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
                    {vesselsError instanceof Error
                      ? vesselsError.message
                      : "Failed to load vessels."}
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
                  value={vesselName}
                  onValueChange={setVesselName}
                  disabled={
                    isLoadingVessels || isVesselsError || vessels.length === 0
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
                    {vessels.map((vessel) => {
                      const vesselCodeName = `${vessel.code} - ${vessel.name}`
                      return (
                        <SelectItem key={vessel.id} value={vesselCodeName}>
                          {vessel.name}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
                {isVesselsError && (
                  <p role="alert" className="text-xs text-destructive">
                    {vesselsError instanceof Error
                      ? vesselsError.message
                      : "Failed to load vessels."}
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
                  value={voyageNumber}
                  onChange={(e) => setVoyageNumber(e.target.value)}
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
                  onValueChange={setOriginPort}
                  disabled={
                    isLoadingDestinationCodes || isDestinationCodesError
                  }
                >
                  <SelectTrigger id="origin-port" className={`${inputClass} w-full`}>
                    <SelectValue
                      placeholder={
                        isLoadingDestinationCodes
                          ? "Loading origin ports..."
                          : "Select origin port"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                    {originPort &&
                      !selectedOriginPortCode &&
                      !isLoadingDestinationCodes && (
                        <SelectItem value={originPort}>
                          {formatDestinationNames(
                            originPort,
                            destinationCodes
                          )}
                        </SelectItem>
                      )}
                    {availableDestinationCodes.map((destinationCode) => (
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
                  onValueChange={setDischargePort}
                  disabled={
                    isLoadingDestinationCodes || isDestinationCodesError
                  }
                >
                  <SelectTrigger id="discharge-port" className={`${inputClass} w-full`}>
                    <SelectValue
                      placeholder={
                        isLoadingDestinationCodes
                          ? "Loading discharge ports..."
                          : "Select discharge port"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="border-zinc-700 bg-[#0A0A0A] text-zinc-100">
                    {dischargePort &&
                      !selectedDischargePortCode &&
                      !isLoadingDestinationCodes && (
                        <SelectItem value={dischargePort}>
                          {formatDestinationNames(
                            dischargePort,
                            destinationCodes
                          )}
                        </SelectItem>
                      )}
                    {availableDestinationCodes.map((destinationCode) => (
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
                  Destination
                </Label>
                <Select
                  value={finalPlaceOfDeliverySelectValue}
                  onValueChange={setFinalPlaceOfDelivery}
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
                    {finalPlaceOfDelivery &&
                      !selectedFinalPlaceCode &&
                      !isLoadingDestinationCodes && (
                        <SelectItem value={finalPlaceOfDelivery}>
                          {formatDestinationList(
                            finalPlaceOfDelivery,
                            availableDestinationCodes
                          )}
                        </SelectItem>
                      )}
                    {availableDestinationCodes.map((destinationCode) => (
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
                        setFinalPlaceOfDelivery(destination)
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
                  value={etdColombo}
                  onChange={(e) => setEtdColombo(e.target.value)}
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
                  value={etaDischargePort}
                  onChange={(e) => setEtaDischargePort(e.target.value)}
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
                  value={etaFinalDeliveryPlace}
                  onChange={(e) => setEtaFinalDeliveryPlace(e.target.value)}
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
                  value={containerNumber}
                  onChange={(e) => setContainerNumber(e.target.value)}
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
                  value={containerSize}
                  onChange={(e) => setContainerSize(e.target.value)}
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
                  value={finalSealNo}
                  onChange={(e) => setFinalSealNo(e.target.value)}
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

          <div className="space-y-4">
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
