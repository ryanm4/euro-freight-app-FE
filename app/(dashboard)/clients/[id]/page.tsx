"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  getClientTypeBadgeClassName,
  getLegacyClientTypeName,
} from "@/hooks/common-hooks"
import { fetchClientById } from "@/lib/api/clients"
import { CLIENT_LIST } from "@/modules/clients/types"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"

export default function ClientDetailsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data: client, isLoading, isError, error } = useQuery<CLIENT_LIST>({
    queryKey: ["client", id],
    queryFn: () => fetchClientById(id),
  })

  const inputClass =
    "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"

  const clientTypes = client
    ? client.client_types?.length
      ? client.client_types
      : client.type !== null
        ? [{ id: client.type, name: getLegacyClientTypeName(client.type) }]
        : []
    : []
  const primaryClientTypes = clientTypes.filter(
    ({ name }) => name === "Client" || name === "Supplier"
  )
  const otherClientTypes = clientTypes.filter(
    ({ name }) => name !== "Client" && name !== "Supplier"
  )

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={client ? `Client CS-${client.id}` : `Client CS-${id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Clients", href: "/clients" },
          ]}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push("/clients")}
        >
          Back
        </Button>
        <Button
          className="rounded-md"
          onClick={() => router.push(`/clients/${id}/edit`)}
        >
          Edit
        </Button>
      </div>

      {isLoading ? (
        <p className="p-4 text-sm text-muted-foreground">
          Loading client details…
        </p>
      ) : isError || !client ? (
        <p role="alert" className="p-4 text-sm text-destructive">
          {isError
            ? error instanceof Error
              ? error.message
              : "Failed to load client details."
            : "Client not found."}
        </p>
      ) : (
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Client Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Client information for record CS-{client.id}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="client-name">Client Name</Label>
              <Input
                id="client-name"
                value={client.name ?? ""}
                readOnly
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contact-person">Contact Person</Label>
              <Input
                id="contact-person"
                value={client.contact_person ?? ""}
                readOnly
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contact-number">Contact Number</Label>
              <Input
                id="contact-number"
                value={client.contact_no ?? ""}
                readOnly
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Client Types</Label>
              {clientTypes.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {primaryClientTypes.length > 0 && (
                    <div className="flex w-fit items-center gap-2 rounded-md border border-zinc-700 bg-[#0A0A0A] p-2">
                      {primaryClientTypes.map((clientType) => (
                        <Badge
                          key={clientType.id}
                          variant="secondary"
                          className={getClientTypeBadgeClassName(
                            clientType.name
                          )}
                        >
                          {clientType.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    {otherClientTypes.map((clientType) => (
                      <div
                        key={clientType.id}
                        className="flex w-[200px] items-center rounded-md border border-zinc-700 bg-[#0A0A0A] px-3 py-2"
                      >
                        <Badge
                          variant="secondary"
                          className={getClientTypeBadgeClassName(
                            clientType.name
                          )}
                        >
                          {clientType.name}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex min-h-9 items-center rounded-md border border-zinc-700 bg-[#0A0A0A] px-3 py-1.5">
                  <span className="text-sm text-muted-foreground">—</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="client-status">Status</Label>
              <Input
                id="client-status"
                value={client.status ?? ""}
                readOnly
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="client-address">Address</Label>
              <Textarea
                id="client-address"
                value={client.address ?? ""}
                readOnly
                className="min-h-20 resize-y border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"
              />
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

