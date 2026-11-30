"use client"

import { Button } from "@/components/ui/button"
import { DRIVER_LIST } from "@/modules/drivers/types"
import {
  IconArrowsSort,
  IconEye,
  IconPencil,
} from "@tabler/icons-react"
import { ColumnDef } from "@tanstack/react-table"

interface DriverTableActions {
  onEdit: (id: string) => void
  onView: (id: string) => void
}

export const driverColumns = (
  actions: DriverTableActions
): ColumnDef<DRIVER_LIST>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Name
        <IconArrowsSort className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "nic_no",
    header: "NIC No",
  },
  {
    accessorKey: "manufacturer_name",
    header: "Manufacturer",
  },
  {
    accessorKey: "contact_no",
    header: "Contact No",
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const id = String(row.original.id)

      return (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => actions.onView(id)}
          >
            <IconEye className="h-4 w-4" />
            View
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => actions.onEdit(id)}
          >
            <IconPencil className="h-4 w-4" />
            Edit
          </Button>
        </div>
      )
    },
  },
]
