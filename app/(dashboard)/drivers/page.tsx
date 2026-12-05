"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { fetchClients } from "@/lib/api/clients"
import { fetchDrivers } from "@/lib/api/drivers"
import { DRIVER_LIST } from "@/modules/drivers/types"
import { CLIENT_LIST } from "@/modules/clients/types"
import { hasClientType } from "@/modules/clients/utils"
import { IconPlus, IconSearch } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { driverColumns } from "./_components/driver-columns"
import { DriverTable } from "./_components/driver-table"

export default function DriversPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["drivers"],
    queryFn: fetchDrivers,
  })
  const {
    data: clientsResponse,
    isLoading: isLoadingClients,
    isError: isClientsError,
  } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })

  const manufacturers = useMemo(() => {
    const clients: CLIENT_LIST[] = Array.isArray(clientsResponse)
      ? clientsResponse
      : (clientsResponse?.data ?? [])
    return clients.filter((client) => hasClientType(client, "Supplier"))
  }, [clientsResponse])

  const drivers = useMemo(() => {
    const response = data as
      | DRIVER_LIST[]
      | { data?: DRIVER_LIST[] }
      | undefined
    const driverList = Array.isArray(response)
      ? response
      : (response?.data ?? [])
    return driverList.map((driver) => ({
      ...driver,
      manufacturer_name: isLoadingClients
        ? "Loading..."
        : (manufacturers.find(
            (manufacturer: { id: number }) =>
              String(manufacturer.id) === String(driver.manufacturer_id)
          )?.name ?? "Unknown manufacturer"),
    }))
  }, [data, isLoadingClients, manufacturers])

  const columns = driverColumns({
    onEdit: (id) => router.push(`/drivers/${id}/edit`),
    onView: (id) => router.push(`/drivers/${id}`),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Drivers"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />

      <div className="flex flex-row justify-between gap-6">
        <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search drivers..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
        </div>
        <Button onClick={() => router.push("/drivers/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load drivers."}
        </p>
      )}
      {isClientsError && (
        <p role="alert" className="text-sm text-destructive">
          Failed to load manufacturer names.
        </p>
      )}

      <div className="mt-2">
        <DriverTable
          columns={columns}
          data={drivers}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
