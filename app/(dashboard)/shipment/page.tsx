"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { getUserType } from "@/hooks/common-hooks"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { fetchShipments } from "@/lib/api/shipments"
import { SHIPMENT } from "@/modules/shipment/types"
import { IconPlus } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { shipmentColumns } from "./_components/shipment-columns"
import { DataTable } from "./_components/shipment-table"

export default function ShipmentPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const userType = getUserType()
  const shippingMode = userType === "admin" ? undefined : userType

  const {
    data,
    isLoading,
    // error,
  } = useQuery({
    queryKey: ["shipments", shippingMode],
    queryFn: () => fetchShipments(shippingMode),
  })

  const { data: destinationCodes = [] } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })

  const actions = {
    onEdit: (id: string) => router.push(`/shipment/${id}/edit`),
    onDelete: (id: string) => {},
    onView: (id: string) => router.push(`/shipment/${id}`),
  }

  const columns = shipmentColumns(actions, undefined, destinationCodes)

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-[24px] pt-0">
      <PageTitleWithBreadcrumb
        title="Shipments"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-end gap-[24px]">
        {/* <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div> */}
        <Button onClick={() => router.push("/shipment/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>
      <div className="mt-4">
        <DataTable
          columns={columns}
          data={(data?.data ?? []) as SHIPMENT[]}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
