"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { fetchDriverById } from "@/lib/api/drivers"
import { DRIVER_LIST } from "@/modules/drivers/types"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import DriverForm from "../../_components/driver-form"

export default function DriverEditPage() {
  const { id } = useParams<{ id: string }>()
  const { data: driver, isLoading, isError, error } = useQuery<DRIVER_LIST>({
    queryKey: ["driver", id],
    queryFn: () => fetchDriverById(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Driver #${driver?.id ?? id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Drivers", href: "/drivers" },
          {
            title: `Driver #${driver?.id ?? id}`,
            href: `/drivers/${driver?.id ?? id}`,
          },
        ]}
      />
      <div className="mt-4">
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">
            Loading driver details…
          </p>
        ) : isError || !driver ? (
          <p role="alert" className="p-4 text-sm text-destructive">
            {isError
              ? error instanceof Error
                ? error.message
                : "Failed to load driver details."
              : "Driver not found."}
          </p>
        ) : (
          <DriverForm driver={driver} />
        )}
      </div>
    </div>
  )
}
