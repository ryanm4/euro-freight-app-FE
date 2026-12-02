"use client"

import { Button } from "@/components/ui/button"
import { FLIGHT_LIST } from "@/modules/flights/types"
import {
  IconArrowsSort,
  IconEye,
  IconPencil,
} from "@tabler/icons-react"
import { ColumnDef } from "@tanstack/react-table"

interface FlightTableActions {
  onEdit: (id: string) => void
  onView: (id: string) => void
}

export const flightColumns = (
  actions: FlightTableActions
): ColumnDef<FLIGHT_LIST>[] => [
  {
    accessorKey: "flight_number",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Flight Number
        <IconArrowsSort className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "airline",
    header: "Airline",
  },
  {
    accessorKey: "local_agent",
    header: "Local Agent",
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const id = String(row.original.id)

      return (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => actions.onView(id)}>
            <IconEye className="h-4 w-4" />
            View
          </Button>
          <Button variant="ghost" size="sm" onClick={() => actions.onEdit(id)}>
            <IconPencil className="h-4 w-4" />
            Edit
          </Button>
        </div>
      )
    },
  },
]
