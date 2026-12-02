"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { fetchVesselById } from "@/lib/api/vessels"
import { VESSEL_LIST } from "@/modules/vessels/types"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import VesselForm from "../../_components/vessel-form"

export default function VesselEditPage() {
  const { id } = useParams<{ id: string }>()
  const {
    data: vessel,
    isLoading,
    isError,
    error,
  } = useQuery<VESSEL_LIST>({
    queryKey: ["vessel", id],
    queryFn: () => fetchVesselById(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Vessel #${vessel?.id ?? id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Vessels", href: "/vessels" },
          {
            title: `Vessel #${vessel?.id ?? id}`,
            href: `/vessels/${vessel?.id ?? id}`,
          },
        ]}
      />
      <div className="mt-4">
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
          <VesselForm vessel={vessel} />
        )}
      </div>
    </div>
  )
}
