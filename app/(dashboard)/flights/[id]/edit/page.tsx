"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { fetchFlightById } from "@/lib/api/flights"
import { FLIGHT_LIST } from "@/modules/flights/types"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import FlightForm from "../../_components/flight-form"

export default function FlightEditPage() {
  const { id } = useParams<{ id: string }>()
  const { data: flight, isLoading, isError, error } = useQuery<FLIGHT_LIST>({
    queryKey: ["flight", id],
    queryFn: () => fetchFlightById(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Flight #${flight?.id ?? id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Flights", href: "/flights" },
          {
            title: `Flight #${flight?.id ?? id}`,
            href: `/flights/${flight?.id ?? id}`,
          },
        ]}
      />
      <div className="mt-4">
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">
            Loading flight details...
          </p>
        ) : isError || !flight ? (
          <p role="alert" className="p-4 text-sm text-destructive">
            {isError
              ? error instanceof Error
                ? error.message
                : "Failed to load flight details."
              : "Flight not found."}
          </p>
        ) : (
          <FlightForm flight={flight} />
        )}
      </div>
    </div>
  )
}
