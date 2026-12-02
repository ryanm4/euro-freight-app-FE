"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchVesselById } from "@/lib/api/vessels"
import { VESSEL_LIST } from "@/modules/vessels/types"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"

const readOnlyFieldClass =
  "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"

export default function VesselDetailsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data: vessel, isLoading, isError, error } = useQuery<VESSEL_LIST>({
    queryKey: ["vessel", id],
    queryFn: () => fetchVesselById(id),
  })

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={vessel ? `Vessel #${vessel.id}` : `Vessel #${id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Vessels", href: "/vessels" },
          ]}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => router.push("/vessels")}>
          Back
        </Button>
        <Button onClick={() => router.push(`/vessels/${id}/edit`)}>
          Edit
        </Button>
      </div>

      {isLoading ? (
        <p className="p-4 text-sm text-muted-foreground">
          Loading vessel details...
        </p>
      ) : isError || !vessel ? (
        <p role="alert" className="p-4 text-sm text-destructive">
          {isError
            ? error instanceof Error
              ? error.message
              : "Failed to load vessel details."
            : "Vessel not found."}
        </p>
      ) : (
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Vessel Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Vessel information for record #{vessel.id}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vessel-code">Code</Label>
              <Input id="vessel-code" value={vessel.code ?? ""} readOnly className={readOnlyFieldClass} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vessel-name">Name</Label>
              <Input id="vessel-name" value={vessel.name ?? ""} readOnly className={readOnlyFieldClass} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vessel-imo">IMO Number</Label>
              <Input id="vessel-imo" value={vessel.imo_no ?? ""} readOnly className={readOnlyFieldClass} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vessel-local-agent">Local Agent</Label>
              <Input id="vessel-local-agent" value={vessel.local_agent ?? ""} readOnly className={readOnlyFieldClass} />
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
