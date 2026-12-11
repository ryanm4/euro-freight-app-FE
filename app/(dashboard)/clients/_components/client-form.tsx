"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CLIENT_TYPE_OPTIONS } from "@/config/enum"
import { createClient } from "@/lib/api/clients"
import { getClientTypeBadgeClassName } from "@/hooks/common-hooks"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export default function ClientForm() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isSaving, setIsSaving] = useState(false)

  // Form states
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [contactNo, setContactNo] = useState("")
  const [contactPerson, setContactPerson] = useState("")
  const status = "Active"
  const [clientTypes, setClientTypes] = useState<number[]>([5])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error("Please enter a client name")
      return
    }

    if (clientTypes.length === 0) {
      toast.error("Please select at least one client type")
      return
    }

    setIsSaving(true)
    const toastId = toast.loading("Creating client...")

    try {
      await createClient({
        name,
        address,
        contact_no: contactNo,
        contact_person: contactPerson,
        status,
        client_type_ids: clientTypes,
        created_by: "ryan", // Hardcoded ryan as per requirement
      })

      toast.success("Client created successfully!", { id: toastId })
      await queryClient.invalidateQueries({ queryKey: ["clients"] })
      router.push("/clients")
      router.refresh()
    } catch (err) {
      console.error(err)
      toast.error(
        err instanceof Error ? err.message : "Failed to create client",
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
          onClick={() => router.push("/clients")}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" className="rounded-md" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>

      <div className="rounded-md border border-neutral-700 bg-neutral-900 p-6">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-zinc-100">
            Client Details
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Provide the required details to register a new client profile
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Client Name */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="name"
              className="text-xs font-medium text-foreground"
            >
              Client Name *
            </Label>
            <Input
              id="name"
              placeholder="Enter Client Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
            />
          </div>

          {/* Contact Person */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="contact-person"
              className="text-xs font-medium text-foreground"
            >
              Contact Person
            </Label>
            <Input
              id="contact-person"
              placeholder="Enter Contact Person"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
            />
          </div>

          {/* Contact Number */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="contact-no"
              className="text-xs font-medium text-foreground"
            >
              Contact Number
            </Label>
            <Input
              id="contact-no"
              placeholder="Enter Contact Number"
              value={contactNo}
              onChange={(e) => setContactNo(e.target.value)}
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
            />
          </div>

          {/* Client Types */}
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

          {/* Address */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label
              htmlFor="address"
              className="text-xs font-medium text-foreground"
            >
              Address
            </Label>
            <Textarea
              id="address"
              placeholder="Enter Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="min-h-[80px] rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
            />
          </div>
        </div>
      </div>
    </form>
  )
}
