"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { fetchFlights } from "@/lib/api/flights"
import { FLIGHT_LIST } from "@/modules/flights/types"
import { IconPlus, IconSearch } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { flightColumns } from "./_components/flight-columns"
import { FlightTable } from "./_components/flight-table"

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
  return []
}

export default function FlightsPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["flights"],
    queryFn: async () => parseFlightList(await fetchFlights()),
  })
  const flights = useMemo(() => data ?? [], [data])

  const columns = flightColumns({
    onEdit: (id) => router.push(`/flights/${id}/edit`),
    onView: (id) => router.push(`/flights/${id}`),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Flights"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-between gap-6">
        <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search flights..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
        </div>
        <Button onClick={() => router.push("/flights/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load flights."}
        </p>
      )}

      <div className="mt-2">
        <FlightTable
          columns={columns}
          data={flights}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
