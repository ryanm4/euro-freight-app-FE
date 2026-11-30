"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import DestinationCodeForm from "../../_components/destination-code-form"
import { fetchDestinationCodeById } from "@/lib/api/destination-codes"
import { DESTINATION_CODE } from "@/modules/destination-codes/types"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"

export default function EditDestinationCodePage() {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, isError, error } = useQuery<DESTINATION_CODE>({
    queryKey: ["destination-code", id],
    queryFn: () => fetchDestinationCodeById(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Destination Code #${data?.id ?? id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Destination Codes", href: "/destination-codes" },
          {
            title: `Destination Code #${data?.id ?? id}`,
            href: `/destination-codes/${data?.id ?? id}`,
          },
        ]}
      />
      <div className="mt-4">
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">
            Loading destination code…
          </p>
        ) : isError || !data ? (
          <p role="alert" className="p-4 text-sm text-destructive">
            {isError
              ? error instanceof Error
                ? error.message
                : "Failed to load destination code."
              : "Destination code not found."}
          </p>
        ) : (
          <DestinationCodeForm destinationCode={data} />
        )}
      </div>
    </div>
  )
}
