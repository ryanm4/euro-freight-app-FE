"use client"

import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { getUserType, isClientUser } from "@/hooks/common-hooks"
import { DESTINATION_CODE } from "@/modules/destination-codes/types"
import { HBL_HAWB } from "@/modules/hbl-hawb/types"
import {
  IconArrowsSort,
  IconEye,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react"
import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { useRouter } from "next/navigation"

interface HBLHAWBTableActions {
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onView: (id: string) => void
}

export const hblHawbColumns = (
  actions: HBLHAWBTableActions,
  options?: { canModify?: boolean },
  destinationCodes: DESTINATION_CODE[] = []
): ColumnDef<HBL_HAWB>[] => {
  const canModify = options?.canModify ?? true
  const userType = getUserType()
  const isClient = isClientUser()

  const formatDate = (date?: string | null) =>
    date ? format(new Date(date), "dd/MMM/yy") : "N/A"
  const formatArrivalPort = (value?: string | null) => {
    if (!value) return "N/A"

    return value
      .split(", ")
      .map((arrivalPort) => {
        const normalizedValue = arrivalPort.trim().toLowerCase()
        const destinationCode = destinationCodes.find(
          (code) =>
            code.code.toLowerCase() === normalizedValue ||
            code.name.toLowerCase() === normalizedValue ||
            `${code.code} - ${code.name}`.toLowerCase() === normalizedValue ||
            normalizedValue.startsWith(`${code.code.toLowerCase()} - `)
        )

        return destinationCode
          ? `${destinationCode.code} - ${destinationCode.name}`
          : arrivalPort
      })
      .join(", ")
  }

  return [
    {
      accessorKey: "id",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          HBL/HAWB ID <IconArrowsSort className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-semibold">
          {row.original.type?.toUpperCase() === "AIR"
            ? `HAWB-${row.original.id}`
            : `HBL-${row.original.id}`}
        </div>
      ),
    },
    {
      accessorKey: "mbl_mawb_no",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          MBL/MAWB No <IconArrowsSort className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-semibold">
          {row.original.mbl_mawb_no === ""
            ? "Pending"
            : row.original.mbl_mawb_no}
        </div>
      ),
    },
    {
      accessorKey: "client_id",
      header: "Client",
      cell: ({ row }) => <div>{row.original.client.name ?? "N/A"}</div>,
    },
    {
      accessorKey: "manufacture_id",
      header: "Manufacturer ID",
      cell: ({ row }) => <div>{row.original.manufacture.name ?? "N/A"}</div>,
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.date),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => <div>{row.original.type ?? "N/A"}</div>,
    },
    {
      accessorKey: "shipment_id",
      header: "Shipment ID",
      // cell: ({ row }) => <div>{row.original.shipment_id ?? "N/A"}</div>,
      cell: ({ row }) => {
        const router = useRouter()
        const ref = row.original.shipment_id ?? "N/A"

        return (
          <button
            type="button"
            className="text-primary underline-offset-4 hover:underline"
            onClick={(e) => {
              e.stopPropagation() // prevents any row-level click handler from also firing
              router.push(`/shipment/${ref}`)
            }}
            disabled={row.original.shipment_id === null} // Disable button if shipment_id is null
          >
            {row.original.type === "SEA" ? `Ocean Shipment-${ref}` : `Air Cargo-${ref}`}
          </button>
        )
      },
    },
    {
      accessorKey: "total_freight_cost",
      header: "Total Freight Cost",
      cell: ({ row }) => <div>{`$ ${row.original.total_freight_cost ?? "N/A"}`}</div>,
    },
    {
      accessorKey: "planned_vessel_name",
      header: "Vessel Name",
      cell: ({ row }) => <div>{row.original.planned_vessel_name ?? "N/A"}</div>,
    },
    {
      accessorKey: "voyage_no",
      header: "Voyage No",
      cell: ({ row }) => <div>{row.original.voyage_no ?? "N/A"}</div>,
    },
    {
      accessorKey: "etd",
      header: "ETD",
      cell: ({ row }) => formatDate(row.original.etd),
    },
    {
      accessorKey: "eta",
      header: "ETA",
      cell: ({ row }) => formatDate(row.original.eta),
    },
    {
      accessorKey: "actual_etd",
      header: "Actual ETD",
      cell: ({ row }) => formatDate(row.original.actual_etd),
    },
    {
      accessorKey: "actual_eta",
      header: "Actual ETA",
      cell: ({ row }) => formatDate(row.original.actual_eta),
    },
    {
      accessorKey: "arrival_port",
      header: "Arrival Port",
      cell: ({ row }) => (
        <div>{formatArrivalPort(row.original.arrival_port)}</div>
      ),
    },
    {
      accessorKey: "inland_location",
      header: "Inland Location",
      cell: ({ row }) => <div>{row.original.inland_location ?? "N/A"}</div>,
    },
    {
      accessorKey: "no_pieces",
      header: "Pieces",
      cell: ({ row }) => (
        <div>
          {row.original.grns?.[0]?.quantity ?? row.original.no_pieces ?? "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "gross_weight",
      header: "Gross Weight",
      cell: ({ row }) => <div>{row.original.gross_weight ?? "N/A"}</div>,
    },
    {
      accessorKey: "chargeable_weight",
      header: "Chargeable Weight",
      cell: ({ row }) => <div>{row.original.chargeable_weight ?? "N/A"}</div>,
    },
    {
      accessorKey: "cbm",
      header: "CBM",
      cell: ({ row }) => <div>{row.original.cbm ?? "N/A"}</div>,
    },
    {
      accessorKey: "container_seal_no",
      header: "Container/Seal No",
      cell: ({ row }) => <div>{row.original.container_seal_no ?? "N/A"}</div>,
    },
    {
      accessorKey: "onboard_date",
      header: "Onboard Date",
      cell: ({ row }) => formatDate(row.original.onboard_date),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge
          status={
            row.original.status?.replaceAll("_", " ").toUpperCase() || "N/A"
          }
          type="HBL_HAWB"
        />
      ),
    },
    {
      accessorKey: "created_by",
      header: "Created By",
      cell: ({ row }) => <div>{row.original.created_by ?? "N/A"}</div>,
    },
    {
      accessorKey: "created_on",
      header: "Created On",
      cell: ({ row }) => formatDate(row.original.created_on),
    },
    {
      accessorKey: "updated_by",
      header: "Updated By",
      cell: ({ row }) => <div>{row.original.updated_by ?? "N/A"}</div>,
    },
    {
      accessorKey: "updated_on",
      header: "Updated On",
      cell: ({ row }) => formatDate(row.original.updated_on),
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const id = String(row.original.id)
        const statusLower = row.original.status?.trim().toLowerCase() ?? ""
        const isCompleted =
          statusLower === "completed" || statusLower === "completed_hbl"
        const recordType = row.original.type?.trim().toLowerCase()
        const isDifferentShippingType =
          (userType === "sea" && recordType === "air") ||
          (userType === "air" && recordType === "sea")
        const canModifyRow =
          canModify && !isClient && !isCompleted && !isDifferentShippingType
        const disabledReason = isClient
          ? "Editing disabled for client users"
          : isCompleted
            ? "Editing disabled for completed records"
            : "Editing disabled for records of another shipping type"

        return (
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 p-0"
                  onClick={() => actions.onView(id)}
                >
                  <IconEye className="h-4 w-4 text-zinc-400 hover:text-zinc-100" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View</TooltipContent>
            </Tooltip>

            {canModify && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 p-0 disabled:opacity-30 disabled:cursor-not-allowed"
                      disabled={!canModifyRow}
                      onClick={() => actions.onEdit(id)}
                    >
                      <IconPencil className="h-4 w-4 text-zinc-400 hover:text-zinc-100" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {canModifyRow
                      ? "Edit"
                      : disabledReason}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 p-0 disabled:opacity-30 disabled:cursor-not-allowed"
                      disabled={!canModifyRow}
                      onClick={() => actions.onDelete(id)}
                    >
                      <IconTrash className="h-4 w-4 text-destructive hover:text-red-400" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {canModifyRow
                      ? "Delete"
                      : disabledReason.replace("Editing", "Deleting")}
                  </TooltipContent>
                </Tooltip>
              </>
            )}
          </div>
        )
      },
    },
  ]
}
