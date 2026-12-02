"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchDestinationCodeById } from "@/lib/api/destination-codes"
import { DESTINATION_CODE } from "@/modules/destination-codes/types"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"

export default function DestinationCodeDetailsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data, isLoading, isError, error } = useQuery<DESTINATION_CODE>({
    queryKey: ["destination-code", id],
    queryFn: () => fetchDestinationCodeById(id),
  })

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={`Destination Code #${data?.id ?? id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Destination Codes", href: "/destination-codes" },
          ]}
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push("/destination-codes")}
        >
          Back
        </Button>
        <Button
          className="rounded-md"
          onClick={() => router.push(`/destination-codes/${id}/edit`)}
        >
          Edit
        </Button>
      </div>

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
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Destination Code Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Destination code record #{data.id}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="destination-code-type">Type</Label>
              <Input
                id="destination-code-type"
                value={data.type ?? ""}
                readOnly
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="destination-code">Code</Label>
              <Input
                id="destination-code"
                value={data.code ?? ""}
                readOnly
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="destination-code">Name</Label>
              <Input
                id="destination-code"
                value={data.name ?? ""}
                readOnly
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"
              />
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
