"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CLIENT_TYPE_OPTIONS } from "@/config/enum"
import {
  getClientTypeBadgeClassName,
  getLegacyClientTypeName,
} from "@/hooks/common-hooks"
import { fetchClientById, updateClient } from "@/lib/api/clients"
import { CLIENT_LIST } from "@/modules/clients/types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { FormEvent, useState } from "react"
import { toast } from "sonner"

const fieldClass =
  "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

function ClientEditForm({ client }: { client: CLIENT_LIST }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [name, setName] = useState(client.name ?? "")
  const [address, setAddress] = useState(client.address ?? "")
  const [contactNo, setContactNo] = useState(client.contact_no ?? "")
  const [contactPerson, setContactPerson] = useState(
    client.contact_person ?? ""
  )
  const [status, setStatus] = useState(
    client.status?.toLowerCase() === "inactive" ? "inactive" : "active"
  )
  const [clientTypes, setClientTypes] = useState<number[]>(() => {
    if (client.client_types?.length) {
      return client.client_types.map((clientType) => clientType.id)
    }

    const legacyTypeName = getLegacyClientTypeName(client.type).toLowerCase()
    const legacyType = CLIENT_TYPE_OPTIONS.find(
      (clientType) => clientType.name.toLowerCase() === legacyTypeName
    )
    return legacyType ? [legacyType.id] : []
  })
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) {
      toast.error("Please enter a client name")
      return
    }

    if (clientTypes.length === 0) {
      toast.error("Please select at least one client type")
      return
    }

    setIsSaving(true)
    const toastId = toast.loading("Updating client...")

    try {
      await updateClient(String(client.id), {
        name: name.trim(),
        address,
        contact_no: contactNo,
        contact_person: contactPerson,
        status,
        client_type_ids: clientTypes,
      })

      toast.success("Client updated successfully!", { id: toastId })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["clients"] }),
        queryClient.invalidateQueries({ queryKey: ["client", String(client.id)] }),
      ])
      router.push(`/clients/${client.id}`)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update client",
        { id: toastId }
      )
    } finally {
      setIsSaving(false)
    }
  }

  const renderClientTypeOption = (
    clientType: (typeof CLIENT_TYPE_OPTIONS)[number],
    className = "flex w-[200px] cursor-pointer items-center gap-2 self-start rounded-md border border-zinc-700 px-3 py-2 text-sm"
  ) => (
    <label key={clientType.id} className={className}>
      <Checkbox
        checked={clientTypes.includes(clientType.id)}
        onCheckedChange={(checked) =>
          setClientTypes((current) =>
            checked
              ? [...current, clientType.id]
              : current.filter((id) => id !== clientType.id)
          )
        }
      />
      <Badge
        variant="secondary"
        className={getClientTypeBadgeClassName(clientType.name)}
      >
        {clientType.name}
      </Badge>
    </label>
  )

  return (
    <form onSubmit={handleSave} className="mx-auto space-y-6">
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className="rounded-md"
          onClick={() => router.push(`/clients/${client.id}`)}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" className="rounded-md" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>

      <section className="rounded-md border border-neutral-700 bg-neutral-900 p-6">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-zinc-100">
            Client Details
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Update the client profile information
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="client-name">Client Name *</Label>
            <Input
              id="client-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contact-person">Contact Person</Label>
            <Input
              id="contact-person"
              value={contactPerson}
              onChange={(event) => setContactPerson(event.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contact-number">Contact Number</Label>
            <Input
              id="contact-number"
              value={contactNo}
              onChange={(event) => setContactNo(event.target.value)}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-foreground">
              Client Types *
            </Label>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2 rounded-md border border-zinc-700 p-2">
                {CLIENT_TYPE_OPTIONS.slice(0, 2).map((clientType) =>
                  renderClientTypeOption(
                    clientType,
                    "flex cursor-pointer items-center gap-2 px-2 py-2 text-sm"
                  )
                )}
              </div>
              <div className="flex flex-col gap-2">
                {CLIENT_TYPE_OPTIONS.slice(2).map((clientType) =>
                  renderClientTypeOption(clientType)
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="client-status">Status</Label>
            <Select value={status} onValueChange={(value) => value && setStatus(value)}>
              <SelectTrigger
                id="client-status"
                className={`${fieldClass} w-full`}
              >
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-neutral-900 text-zinc-100">
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="client-address">Address</Label>
            <Textarea
              id="client-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="min-h-20 resize-y rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
            />
          </div>
        </div>
      </section>
    </form>
  )
}

export default function ClientEditPage() {
  const { id } = useParams<{ id: string }>()
  const { data: client, isLoading, isError, error } = useQuery<CLIENT_LIST>({
    queryKey: ["client", id],
    queryFn: () => fetchClientById(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit Client CS-${id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Clients", href: "/clients" },
          { title: `Client CS-${id}`, href: `/clients/${id}` },
        ]}
      />

      <div className="mt-4">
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
          <ClientEditForm client={client} />
        )}
      </div>
    </div>
  )
}