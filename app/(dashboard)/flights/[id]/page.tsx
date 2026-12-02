"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchFlightById } from "@/lib/api/flights"
import { FLIGHT_LIST } from "@/modules/flights/types"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"

const readOnlyFieldClass =
  "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"

export default function FlightDetailsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data: flight, isLoading, isError, error } = useQuery<FLIGHT_LIST>({
    queryKey: ["flight", id],
    queryFn: () => fetchFlightById(id),
  })

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={flight ? `Flight #${flight.id}` : `Flight #${id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Flights", href: "/flights" },
          ]}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => router.push("/flights")}>
          Back
        </Button>
        <Button onClick={() => router.push(`/flights/${id}/edit`)}>
          Edit
        </Button>
      </div>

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
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Flight Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Flight information for record #{flight.id}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="flight-number">Flight Number</Label>
              <Input
                id="flight-number"
                value={flight.flight_number ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="flight-airline">Airline</Label>
              <Input
                id="flight-airline"
                value={flight.airline ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="flight-local-agent">Local Agent</Label>
              <Input
                id="flight-local-agent"
                value={flight.local_agent ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
