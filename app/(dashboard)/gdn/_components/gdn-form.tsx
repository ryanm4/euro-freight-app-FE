"use client"

interface PackingListRow {
  total_weight: string
  id: number
  packingListNo: string
  documentDate: string
  shipTo: string
  shippingMode: string
  totalCartons: number
  totalCbm: string
  totalNetWeightKg: string
  totalQuantity: number
  totalVolume: string
  total_gross_weight_kg: string
}

interface MeasurementRow {
  id: number
  length: string
  width: string
  height: string
  total: string
  uom: string
  cbm: string
  volume: string
}

type MeasurementInput = Pick<
  MeasurementRow,
  "length" | "width" | "height" | "total" | "uom"
>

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { fetchClients } from "@/lib/api/clients"
import { fetchDrivers } from "@/lib/api/drivers"
import { createGoodsDispatchNote } from "@/lib/api/goods_dispatch_notes"
import { fetchPackingListsByType } from "@/lib/api/packing_lists"
import { fetchWharfStaff } from "@/lib/api/wharf_staff"
import { getUserType, isValidSealNumber } from "@/hooks/common-hooks"
import { hasClientType } from "@/modules/clients/utils"
import { CLIENT_LIST } from "@/modules/clients/types"
import { cn } from "@/lib/utils"
import { IconCalendarFilled, IconTrash } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { format, isValid, parse } from "date-fns"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

const DISPATCH_LOCATION_OPTIONS = [
  {
    label: "Airport – Katunayaka (Air)",
    value: "Katunayaka Airport",
    dispatchType: "air",
  },
  {
    label: "Sea Port – Colombo Port (FCL)",
    value: "Colombo Port",
    dispatchType: "fcl",
  },
  {
    label: "Consolidator's Warehouse – ACE Yard (LCL)",
    value: "ACE Yard",
    dispatchType: "lcl",
  },
]

const TRANSPORT_MODE_OPTIONS = ["FCL container", "Lorry"]

const CONTAINER_SIZE_OPTIONS = ["20GP", "40GP", "40HC"]

const CUSTOM_DOC_STATUS_OPTIONS = ["Pending", "In Progress", "Completed"]

const STATUS_OPTIONS = ["Draft", "Saved", "Completed"]

const UOM_OPTIONS = ["cm", "m"]



export default function GoodsDispatchNoteForm() {
  const router = useRouter()
  const lengthInputRefs = useRef<Record<number, HTMLInputElement | null>>({})
  const [isSaving, setIsSaving] = useState(false)

  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"))
  const [gdnReference, setGdnReference] = useState("")
  const [vehicleNo, setVehicleNo] = useState("")
  const [manufacturer, setManufacturer] = useState("")
  const [driver, setDriver] = useState("")
  const [wharfStaff, setWharfStaff] = useState("")
  const [deliveredTo, setDeliveredTo] = useState("")
  const [transportMode, setTransportMode] = useState("")
  const [containerNo, setContainerNo] = useState("")
  const [containerSize, setContainerSize] = useState("")
  const [primarySealNo, setPrimarySealNo] = useState("")
  const [secondarySealNo, setSecondarySealNo] = useState("")
  const [customDocStatus, setCustomDocStatus] = useState("")
  const [status, setStatus] = useState("Draft")
  const [remarks, setRemarks] = useState("")
  const [client, setClient] = useState("")
  const [forwarder, setForwarder] = useState("")
  const [driverNic, setDriverNic] = useState("")
  const [driverContactNo, setDriverContactNo] = useState("")
  const [wharfStaffContactNo, setWharfStaffContactNo] = useState("")

  const [driverContactNoOptional, setDriverContactNoOptional] = useState("")
  const [wharfStaffContactNoOptional, setWharfStaffContactNoOptional] =
    useState("")
  const [quantityLoaded, setQuantityLoaded] = useState("")

  const EMPTY_DRAFT = {
    length: "",
    width: "",
    height: "",
    total: "",
    uom: "cm",
  }

  // Shipment Measurements — repeatable rows
  const [measurements, setMeasurements] = useState<MeasurementRow[]>([])
  // The single top entry row the user is currently filling in
  const [draft, setDraft] = useState(EMPTY_DRAFT)

  const draftLengthRef = useRef<HTMLInputElement | null>(null)

  const [selectedRows, setSelectedRows] = useState<number[]>([])
  const userType = getUserType()

  const { data } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })

  const selectedDispatchLocation = DISPATCH_LOCATION_OPTIONS.find(
    (option) => option.value === deliveredTo
  )
  const packingListType = selectedDispatchLocation?.dispatchType

  const { data: packingLists } = useQuery({
    queryKey: ["packingLists", "completed", deliveredTo, packingListType],
    queryFn: () => fetchPackingListsByType("completed", packingListType),
    enabled: !!packingListType,
  })

  const { data: driversData } = useQuery({
    queryKey: ["drivers"],
    queryFn: fetchDrivers,
  })

  const { data: wharfStaffData } = useQuery({
    queryKey: ["wharfStaff"],
    queryFn: fetchWharfStaff,
  })

  const driverOptions = useMemo(() => driversData?.data ?? [], [driversData])

  const wharfStaffOptions = useMemo(
    () => wharfStaffData?.data ?? [],
    [wharfStaffData]
  )

  const manufacturerOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Supplier")
    ) || []
  }, [data])

  const clientOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Client")
    ) || []
  }, [data])

  const forwarderOptions = useMemo(() => {
    return data?.data?.filter((c: CLIENT_LIST) =>
      hasClientType(c, "Forwarder")
    ) || []
  }, [data])

  const addMeasurement = () => {
    const newId = Date.now()
    setMeasurements((prev) => [
      ...prev,
      {
        id: newId,
        length: "",
        width: "",
        height: "",
        total: "",
        uom: "cm",
        cbm: "",
        volume: "",
      },
    ])
    // wait for the new row to mount, then focus its Length input
    requestAnimationFrame(() => {
      lengthInputRefs.current[newId]?.focus()
    })
  }

  const handleMeasurementKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowId: number
  ) => {
    if (e.key !== "Enter") return
    e.preventDefault()

    const isLastRow = measurements[measurements.length - 1]?.id === rowId

    if (isLastRow) {
      addMeasurement()
    }
  }

  const updateMeasurement = (
    id: number,
    field: "length" | "width" | "height" | "total" | "uom" | "cbm" | "volume",
    value: string
  ) => {
    setMeasurements((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    )
  }

  // Normalizes L/W/H to centimeters so the same formulas below always work,
  // regardless of whether the row's UOM is "cm" or "m".
  const getDimsInCm = (row: MeasurementInput) => {
    const l = Number(row.length)
    const w = Number(row.width)
    const h = Number(row.height)
    const factor = row.uom === "m" ? 100 : 1
    return { l: l * factor, w: w * factor, h: h * factor }
  }

  // Total volume in Cubic Meters (CBM) for this row (all packages included):
  //   (L(cm) x W(cm) x H(cm) x Number of packages) / 1,000,000
  const getRowCbm = (row: MeasurementInput) => {
    const { l, w, h } = getDimsInCm(row)
    const packages = Number(row.total)
    return (l * w * h * packages) / 1_000_000
  }

  // CBM for a single carton — used to scale by the actual Quantity Loaded,
  // which may differ from the packages entered for this particular row.
  const getRowCbmPerCarton = (row: MeasurementInput) => {
    const packages = Number(row.total)
    if (!packages) return 0
    return getRowCbm(row) / packages
  }

  // "Volume" figure per the second formula supplied:
  //   (L(cm) x W(cm) x H(cm) x Number of packages) / 6000
  // Note: this is the volumetric-weight formula (result is in kg, not m³).
  // It's kept separate from getRowCbm (the true m³ figure) since the two
  // use different divisors and represent different things.
  const getRowTotalVolume = (row: MeasurementInput) => {
    const { l, w, h } = getDimsInCm(row)
    const packages = Number(row.total)
    return (l * w * h * packages) / 6000
  }

  // Volume based on the actual Quantity Loaded (rather than the packages
  // entered for the row), used for the saved "calculated_volume_m3" figure.
  const getRowCalculatedVolume = (row: MeasurementInput) => {
    return getRowCbmPerCarton(row) * Number(quantityLoaded)
  }

  const totalCalculatedVolume = useMemo(() => {
    return measurements.reduce((sum, row) => sum + getRowCbm(row), 0)
  }, [measurements, quantityLoaded])

  const toggleRow = (id: number) => {
    setSelectedRows((prev) => {
      // Always allow unchecking
      if (prev.includes(id)) {
        return prev.filter((r) => r !== id)
      }

      const row = rows.find((r) => r.id === id)
      if (!row) return prev

      // If something is already selected, block a different shipping mode
      if (lockedShippingMode && row.shippingMode !== lockedShippingMode) {
        toast.error(
          `You can only select packing lists with the same Shipping Mode (${lockedShippingMode}).`
        )
        return prev
      }

      // If something is already selected, block a different Ship To
      if (lockedShipTo && row.shipTo !== lockedShipTo) {
        toast.error(
          `You can only select packing lists with the same Ship To (${lockedShipTo}).`
        )
        return prev
      }

      return [...prev, id]
    })
  }

  const rows: PackingListRow[] = useMemo(() => {
    console.log("packingLists?.data", packingLists?.data)
    return (
      packingLists?.data?.map((pl: any) => ({
        id: pl.packing_list_id,
        packingListNo: pl.packing_list_no ?? "",
        documentDate: pl.document_date
          ? format(new Date(pl.document_date), "dd/MMM/yy HH:mm")
          : "N/A",
        shipTo: pl.ship_to ?? "",
        shippingMode: pl.shipping_mode ?? "",
        totalCartons: pl.total_cartons ?? 0,
        totalCbm: pl.total_cbm ?? "0",
        totalNetWeightKg: pl.total_net_weight_kg ?? "0",
        total_weight: pl.total_gross_weight_kg ?? "0",
        totalQuantity: pl.total_quantity ?? 0,
        totalVolume: pl.total_volume ?? "0",
      })) ?? []
    )
  }, [packingLists])

  const selectedPackingListRows = useMemo(
    () => rows.filter((r) => selectedRows.includes(r.id)),
    [rows, selectedRows]
  )

  const derivedClient = selectedPackingListRows[0] ?? null
  const derivedForwarder = selectedPackingListRows[0] ?? null

  const selectedDriver = useMemo(
    () => driverOptions.find((d: any) => String(d.id) === driver),
    [driverOptions, driver]
  )

  const selectedWharfStaff = useMemo(
    () => wharfStaffOptions.find((w: any) => String(w.id) === wharfStaff),
    [wharfStaffOptions, wharfStaff]
  )

  const packingListQuantity = useMemo(
    () =>
      selectedRows.reduce((accumulator, id) => {
        const packingList = packingLists?.data?.find(
          (pl: any) => pl.packing_list_id === id
        )
        return accumulator + (packingList?.total_cartons ?? 0)
      }, 0),
    [selectedRows, packingLists]
  )

  const packingListGrossWeight = useMemo(
    () =>
      selectedRows.reduce((accumulator, id) => {
        const packingList = packingLists?.data?.find(
          (pl: any) => pl.packing_list_id === id
        )
        return accumulator + Number(packingList?.total_gross_weight_kg ?? 0)
      }, 0),
    [selectedRows, packingLists]
  )

  const calculatedGrossWeight = useMemo(() => {
    return packingListGrossWeight ? packingListGrossWeight.toFixed(3) : ""
  }, [packingListGrossWeight])

  const quantityExceedsAvailable = useMemo(() => {
    const loaded = Number(quantityLoaded)
    return quantityLoaded !== "" && loaded > packingListQuantity
  }, [quantityLoaded, packingListQuantity])

  const lockedShippingMode = useMemo(() => {
    return selectedPackingListRows[0]?.shippingMode ?? null
  }, [selectedPackingListRows])

  const lockedShipTo = useMemo(() => {
    return selectedPackingListRows[0]?.shipTo ?? null
  }, [selectedPackingListRows])

  const handleSave = async () => {
    if (!customDocStatus) {
      toast.error("Please select a Custom Doc Status.")
      return
    }
    if (!derivedClient || !derivedForwarder) {
      toast.error(
        "Please select at least one packing list to derive Client and Forwarder."
      )
      return
    }
    if (!manufacturer || !date) {
      toast.error("Please fill in Date and Manufacturer.")
      return
    }
    if (!deliveredTo) {
      toast.error("Please select a Dispatch Location.")
      return
    }
    if (!transportMode) {
      toast.error("Please select a Cargo Transport Mode.")
      return
    }
    if (
      transportMode === "FCL container" &&
      (!containerNo || !containerSize || !primarySealNo || !secondarySealNo)
    ) {
      toast.error(
        "Please fill in Container No, Container Size, Primary Seal No, and Secondary Seal No."
      )
      return
    }
    if (
      transportMode === "FCL container" &&
      !isValidSealNumber(containerNo)
    ) {
      toast.error(
        "Container No must be 4 letters followed by 7 numbers, with no spaces or special characters."
      )
      return
    }
    // if (
    //   transportMode === "FCL container" &&
    //   !isValidSealNumber(primarySealNo)
    // ) {
    //   toast.error(
    //     "Primary Seal No must be 4 letters followed by 7 numbers, with no spaces or special characters."
    //   )
    //   return
    // }
    if (!driver) {
      toast.error("Please select a Driver.")
      return
    }
    if (!wharfStaff) {
      toast.error("Please select Wharf Staff.")
      return
    }
    if (!status) {
      toast.error("Please select a Status.")
      return
    }
    if (!client || !forwarder) {
      toast.error("Please select a Client and Forwarder.")
      return
    }
    if (!quantityLoaded || Number(quantityLoaded) <= 0) {
      toast.error("Please enter a valid Quantity Loaded.")
      return
    }
    if (Number(quantityLoaded) > packingListQuantity) {
      toast.error(
        `Quantity Loaded (${quantityLoaded}) cannot exceed the Packing List Quantity (${packingListQuantity}).`
      )
      return
    }

    try {
      setIsSaving(true)

      const formattedDate = `${date} 00:00:00`

      await createGoodsDispatchNote({
        client_id: Number(client),
        forwarder_id: Number(forwarder),
        manufacture_id: Number(manufacturer),
        date: formattedDate,
        packing_list_ids: selectedRows,
        cartoons: quantityLoaded,
        gross_weight: calculatedGrossWeight,
        gross_volume: totalCalculatedVolume,
        status: status,
        // TODO: replace with the actual logged-in user (e.g. from an auth/session context)
        created_by: "admin",
        gdn_grn_ref: null,
        vehicle_no: vehicleNo,
        driver_id: Number(driver),
        dispatch_location: deliveredTo,
        transport_mode: transportMode,
        ...(transportMode === "FCL container"
          ? {
              container_no: containerNo,
              container_size: containerSize,
              primary_seal_no: primarySealNo,
              secondary_seal_no: secondarySealNo,
            }
          : {}),
        custom_doc_status: customDocStatus,
        wharf_staff_id: Number(wharfStaff),
        driver_contact_no: driverContactNoOptional,
        wharf_contact_no: wharfStaffContactNoOptional,
        measurements: measurements.map((m) => ({
          length_cm: Number(m.length),
          width_cm: Number(m.width),
          height_cm: Number(m.height),
          per_carton_volume_m3: getRowCbmPerCarton(m),
          calculated_volume_m3: getRowCalculatedVolume(m),
          total: Number(m.total),
          packages: Number(m.total),
          uom: m.uom,
          cbm: Number(m.cbm),
          volume: Number(m.volume),
        })),
      })
      toast.success("Goods dispatch note created successfully.")
      router.push("/gdn")
    } catch (err) {
      console.error(err)
      toast.error("Unable to save the goods dispatch note. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const updateDraftField = (
    field: "length" | "width" | "height" | "total" | "uom",
    value: string
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  const isDraftValid = useMemo(() => {
    return (
      draft.length !== "" &&
      draft.width !== "" &&
      draft.height !== "" &&
      draft.total !== "" &&
      Number(draft.length) > 0 &&
      Number(draft.width) > 0 &&
      Number(draft.height) > 0 &&
      Number(draft.total) > 0
    )
  }, [draft])

  const handleAddMeasurement = () => {
    if (!isDraftValid) return

    const cbm = getRowCbm(draft)
    const volume = getRowTotalVolume(draft)

    const newRow: MeasurementRow = {
      id: Date.now(),
      ...draft,
      cbm: cbm.toFixed(4),
      volume: volume.toFixed(4),
    }

    setMeasurements((prev) => [...prev, newRow])
    setDraft(EMPTY_DRAFT)

    // send focus back to Length for rapid entry, VB6-grid style
    requestAnimationFrame(() => {
      draftLengthRef.current?.focus()
    })
  }

  const handleDraftKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return
    e.preventDefault()
    handleAddMeasurement()
  }

  const removeMeasurement = (id: number) => {
    setMeasurements((prev) => prev.filter((m) => m.id !== id))
  }

  useEffect(() => {
    setDriverNic(selectedDriver?.nic_no ?? "")
    setDriverContactNo(selectedDriver?.contact_no ?? "")
  }, [selectedDriver])

  useEffect(() => {
    setWharfStaffContactNo(selectedWharfStaff?.contact_no ?? "")
  }, [selectedWharfStaff])

  useEffect(() => {
    setMeasurements((prev) =>
      prev.map((row) => {
        const cbm = getRowCbm(row)
        const volume = getRowTotalVolume(row)

        const cbmStr = isFinite(cbm) ? cbm.toFixed(4) : ""
        const volumeStr = isFinite(volume) ? volume.toFixed(4) : ""

        // avoid unnecessary re-renders / update loops
        if (row.cbm === cbmStr && row.volume === volumeStr) return row

        return { ...row, cbm: cbmStr, volume: volumeStr }
      })
    )
  }, [
    measurements
      .map((m) => `${m.length}-${m.width}-${m.height}-${m.total}-${m.uom}`)
      .join("|"),
  ])

  return (
    <div className="mx-auto space-y-5">
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push("/gdn")}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button className="rounded-md" onClick={handleSave} disabled={isSaving}>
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
              Core shipment reference information.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="date"
                  className="text-xs font-medium text-foreground"
                >
                  Date
                </Label>
                <Button
                  id="date"
                  variant="outline"
                  disabled
                  className={cn(
                    "h-9 w-full justify-start rounded-md border-neutral-700 bg-[#0A0A0A] pl-3 text-left text-sm font-normal text-zinc-100 opacity-100 disabled:cursor-not-allowed disabled:opacity-100",
                    !date && "text-zinc-500"
                  )}
                >
                  {date
                    ? (() => {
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
                        const selectedDate = parseDate(date)
                        return selectedDate
                          ? format(selectedDate, "yyyy-MM-dd")
                          : "Pick a date"
                      })()
                    : "Pick a date"}
                  <IconCalendarFilled className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="gdn-reference"
                  className="text-xs font-medium text-foreground"
                >
                  GDN/GRN Reference
                </Label>
                <Input
                  id="gdn-reference"
                  placeholder="Enter GDN/GRN Reference"
                  value={gdnReference}
                  onChange={(e) => setGdnReference(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                  disabled
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Status
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="gdn-destination"
                  className="text-xs font-medium text-foreground"
                >
                  Destination
                </Label>
                <Input
                  id="gdn-destination"
                  placeholder="Enter Destination"
                  value={lockedShipTo ?? ""}
                  disabled
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Business Partners
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Client and Forwarder are derived automatically from the selected
              packing list(s) and cannot be changed here.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Customer (Client)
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
                  Forwarder
                </Label>
                <Select value={forwarder} onValueChange={setForwarder}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Forwarder" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {forwarderOptions.map((c: any) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Manufacturer
                </Label>
                <Select value={manufacturer} onValueChange={setManufacturer}>
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Manufacturer" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {manufacturerOptions.map((c: any) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Dispatch Location & Transport
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Where the shipment is dispatched from and how it's moving.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Delivered To
              </Label>
              <Select
                value={deliveredTo}
                onValueChange={(value) => {
                  setDeliveredTo(value)
                  setSelectedRows([])
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                  <SelectValue placeholder="Choose Delivered To Location" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                  {DISPATCH_LOCATION_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      disabled={
                        (userType === "sea" &&
                          opt.value === "Katunayaka Airport") ||
                        (userType === "air" &&
                          opt.value !== "Katunayaka Airport")
                      }
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Cargo Transport Mode
              </Label>
              <Select value={transportMode} onValueChange={setTransportMode}>
                <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                  <SelectValue placeholder="Choose Transport Mode" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                  {TRANSPORT_MODE_OPTIONS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {transportMode === "FCL container" && (
              <div className="space-y-4 rounded-md border border-neutral-800 bg-neutral-950/40 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="container-no"
                      className="text-xs font-medium text-foreground"
                    >
                      Container Number
                    </Label>
                    <Input
                      id="container-no"
                      placeholder="Enter Container Number"
                      value={containerNo}
                      onChange={(e) => setContainerNo(e.target.value)}
                      className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-foreground">
                      Container Size
                    </Label>
                    <Select
                      value={containerSize}
                      onValueChange={setContainerSize}
                    >
                      <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                        <SelectValue placeholder="Choose Size" />
                      </SelectTrigger>
                      <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                        {CONTAINER_SIZE_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="primary-seal-no"
                      className="text-xs font-medium text-foreground"
                    >
                      Primary Seal Number
                    </Label>
                    <Input
                      id="primary-seal-no"
                      placeholder="ABCD1234567"
                      maxLength={11}
                      value={primarySealNo}
                      onChange={(e) => setPrimarySealNo(e.target.value)}
                      className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label
                      htmlFor="secondary-seal-no"
                      className="text-xs font-medium text-foreground"
                    >
                      Secondary (Final) Seal Number
                    </Label>
                    <Input
                      id="secondary-seal-no"
                      placeholder="Enter Secondary Seal Number"
                      value={secondarySealNo}
                      onChange={(e) => setSecondarySealNo(e.target.value)}
                      className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Vehicle & Personnel
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Driver and wharf staff details are extracted from their existing
              profiles.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="vehicle-no"
                className="text-xs font-medium text-foreground"
              >
                Vehicle No
              </Label>
              <Input
                id="vehicle-no"
                placeholder="Enter Vehicle No"
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value)}
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Driver
              </Label>
              <Select value={driver} onValueChange={setDriver}>
                <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                  <SelectValue placeholder="Choose Driver" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                  {driverOptions.map((d: any) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Driver NIC
                </Label>
                <Input
                  disabled
                  id="driver-nic"
                  placeholder="Enter Driver NIC"
                  value={driverNic}
                  onChange={(e) => setDriverNic(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Driver Contact No
                </Label>
                <Input
                  disabled
                  id="driver-contact-no"
                  placeholder="Enter Driver Contact No"
                  value={driverContactNo}
                  onChange={(e) => setDriverContactNo(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Driver Contact No (Optional)
                </Label>
                <Input
                  id="driver-contact-no-optional"
                  placeholder="Enter Driver Contact No (Optional)"
                  value={driverContactNoOptional}
                  onChange={(e) => setDriverContactNoOptional(e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Wharf Staff
              </Label>
              <Select value={wharfStaff} onValueChange={setWharfStaff}>
                <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                  <SelectValue placeholder="Choose Wharf Staff" />
                </SelectTrigger>
                <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                  {wharfStaffOptions.map((w: any) => (
                    <SelectItem key={w.id} value={String(w.id)}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Wharf Staff Contact No
              </Label>
              <Input
                disabled
                id="wharf-staff-contact-no"
                placeholder="Enter Wharf Staff Contact No"
                value={wharfStaffContactNo}
                onChange={(e) => setWharfStaffContactNo(e.target.value)}
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-foreground">
                Wharf Staff Contact No (Optional)
              </Label>
              <Input
                id="wharf-staff-contact-no-optional"
                placeholder="Enter Wharf Staff Contact No (Optional)"
                value={wharfStaffContactNoOptional}
                onChange={(e) => setWharfStaffContactNoOptional(e.target.value)}
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-1">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Available Packing Lists
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Select the packing list(s) for this dispatch. Customer and
              Forwarder above are extracted automatically from your selection.
            </p>
          </div>

          <div className="space-y-4">
            <div className="overflow-x-auto rounded-md border border-neutral-700">
              <Table>
                <TableHeader>
                  <TableRow className="border-neutral-700 hover:bg-transparent">
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Packing List No
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Date
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Ship To
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Shipping Mode
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Total Cartons
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Total CBM
                    </TableHead>
                    {/* <TableHead className="text-xs font-medium text-zinc-400">
                      Total Net Weight(kg)
                    </TableHead> */}
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Total Pieces
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Total Weight
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Total Volume
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.length ? (
                    rows.map((row) => (
                      <TableRow
                        key={row.id}
                        className="border-neutral-800 hover:bg-neutral-800/40"
                      >
                        <TableCell className="text-sm text-zinc-100">
                          {row.packingListNo}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.documentDate}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.shipTo}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.shippingMode}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.totalCartons}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.totalCbm}
                        </TableCell>
                        {/* <TableCell className="text-sm text-zinc-300">
                          {row.totalNetWeightKg}
                        </TableCell> */}
                        <TableCell className="text-sm text-zinc-300">
                          {row.totalQuantity}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.total_weight}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.totalVolume}
                        </TableCell>
                        <TableCell>
                          {(() => {
                            const isDisabled =
                              !!lockedShippingMode &&
                              row.shippingMode !== lockedShippingMode &&
                              !selectedRows.includes(row.id)

                            const checkboxEl = (
                              <Checkbox
                                checked={selectedRows.includes(row.id)}
                                disabled={isDisabled}
                                onCheckedChange={() => toggleRow(row.id)}
                                className="border-neutral-600"
                              />
                            )

                            if (!isDisabled) return checkboxEl

                            return (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    {/* span wrapper so the tooltip still fires on a disabled checkbox */}
                                    <span className="inline-flex cursor-not-allowed">
                                      {checkboxEl}
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent className="border-neutral-700 bg-[#0A0A0A] text-xs text-zinc-100">
                                    Shipping Mode locked to {lockedShippingMode}
                                    . Deselect all rows to switch modes.
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )
                          })()}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className="h-24 text-center text-sm text-zinc-500"
                      >
                        No results.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Packing Information
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Planned cartons and the actual physical count loaded.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="cartons"
                  className="text-xs font-medium text-foreground"
                >
                  Packing List Quantity
                </Label>
                <Input
                  disabled
                  id="cartons"
                  placeholder="Enter Cartons"
                  value={packingListQuantity}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="quantity-loaded"
                  className="text-xs font-medium text-foreground"
                >
                  Quantity Loaded
                </Label>
                <Input
                  id="quantity-loaded"
                  type="number"
                  max={packingListQuantity}
                  placeholder="Enter Quantity Loaded"
                  value={quantityLoaded}
                  onChange={(e) => {
                    const val = e.target.value
                    // Clamp so the user can't type past the available quantity
                    if (val !== "" && Number(val) > packingListQuantity) {
                      setQuantityLoaded(String(packingListQuantity))
                    } else {
                      setQuantityLoaded(val)
                    }
                  }}
                  className={cn(
                    "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500",
                    quantityExceedsAvailable &&
                      "border-red-500 focus-visible:ring-red-500"
                  )}
                />
                {quantityExceedsAvailable && (
                  <p className="text-xs text-red-500">
                    Cannot exceed Packing List Quantity ({packingListQuantity})
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Customs Document Status
                </Label>
                <Select
                  value={customDocStatus}
                  onValueChange={setCustomDocStatus}
                >
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="Choose Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {CUSTOM_DOC_STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="gross-weight"
                  className="text-xs font-medium text-foreground"
                >
                  Gross Weight
                </Label>
                <Input
                  disabled
                  id="gross-weight"
                  placeholder="Calculated Gross Weight"
                  value={calculatedGrossWeight}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">
                Shipment Measurements
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Enter a carton dimension set, then click Add (or hit Enter) to
                add it to the list below.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Entry row */}
            <div className="flex items-end gap-2 rounded-md border border-neutral-800 bg-neutral-950/40 p-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label
                  htmlFor="draft-length"
                  className="text-xs font-medium text-foreground"
                >
                  Length ({draft.uom})
                </Label>
                <Input
                  ref={draftLengthRef}
                  id="draft-length"
                  placeholder="Length"
                  value={draft.length}
                  onChange={(e) => updateDraftField("length", e.target.value)}
                  onKeyDown={handleDraftKeyDown}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label
                  htmlFor="draft-width"
                  className="text-xs font-medium text-foreground"
                >
                  Width ({draft.uom})
                </Label>
                <Input
                  id="draft-width"
                  placeholder="Width"
                  value={draft.width}
                  onChange={(e) => updateDraftField("width", e.target.value)}
                  onKeyDown={handleDraftKeyDown}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label
                  htmlFor="draft-height"
                  className="text-xs font-medium text-foreground"
                >
                  Height ({draft.uom})
                </Label>
                <Input
                  id="draft-height"
                  placeholder="Height"
                  value={draft.height}
                  onChange={(e) => updateDraftField("height", e.target.value)}
                  onKeyDown={handleDraftKeyDown}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label
                  htmlFor="draft-total"
                  className="text-xs font-medium text-foreground"
                >
                  Packages
                </Label>
                <Input
                  id="draft-total"
                  placeholder="Total Packages"
                  value={draft.total}
                  onChange={(e) => updateDraftField("total", e.target.value)}
                  onKeyDown={handleDraftKeyDown}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  UOM
                </Label>
                <Select
                  value={draft.uom}
                  onValueChange={(val) => updateDraftField("uom", val)}
                >
                  <SelectTrigger className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500">
                    <SelectValue placeholder="UOM" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    {UOM_OPTIONS.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  CBM (m³)
                </Label>
                <Input
                  disabled
                  value={isDraftValid ? getRowCbm(draft).toFixed(4) : "0.0000"}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                />
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <Label className="text-xs font-medium text-foreground">
                  Volume Weight (kg)
                </Label>
                <Input
                  disabled
                  value={
                    isDraftValid
                      ? getRowTotalVolume(draft).toFixed(4)
                      : "0.0000"
                  }
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                />
              </div>

              <Button
                onClick={handleAddMeasurement}
                disabled={!isDraftValid}
                className="mb-0.5 h-9 rounded-md"
              >
                Add
              </Button>
            </div>

            {/* Committed rows table */}
            <div className="overflow-x-auto rounded-md border border-neutral-700">
              <Table>
                <TableHeader>
                  <TableRow className="border-neutral-700 hover:bg-transparent">
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Length
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Width
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Height
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Packages
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      UOM
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      CBM (m³)
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Volume Weight (kg)
                    </TableHead>
                    <TableHead className="text-xs font-medium text-zinc-400">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {measurements.length ? (
                    measurements.map((row) => (
                      <TableRow
                        key={row.id}
                        className="border-neutral-800 hover:bg-neutral-800/40"
                      >
                        <TableCell className="text-sm text-zinc-300">
                          {row.length}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.width}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.height}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.total}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.uom}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.cbm}
                        </TableCell>
                        <TableCell className="text-sm text-zinc-300">
                          {row.volume}
                        </TableCell>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => removeMeasurement(row.id)}
                            className="flex items-center justify-center rounded-md border border-neutral-300 bg-neutral-100 p-2 text-red-600 transition-colors hover:bg-red-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-red-400 dark:hover:bg-neutral-700"
                          >
                            <IconTrash size={15} />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="h-20 text-center text-sm text-zinc-500"
                      >
                        No measurements added yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end border-t border-neutral-800 pt-3">
              <div className="text-xs text-zinc-400">
                Total Calculated Volume:{" "}
                <span className="font-medium text-zinc-100">
                  {totalCalculatedVolume.toFixed(4)} m³
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-1">
        <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Additional Information
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Any other notes relevant to this dispatch.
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
      </div>
    </div>
  )
}
