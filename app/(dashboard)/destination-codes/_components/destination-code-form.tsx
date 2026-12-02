"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  createDestinationCode,
  updateDestinationCode,
} from "@/lib/api/destination-codes"
import {
  DESTINATION_CODE,
  DestinationCodePayload,
} from "@/modules/destination-codes/types"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"
import { toast } from "sonner"

export default function DestinationCodeForm({
  destinationCode,
}: {
  destinationCode?: DESTINATION_CODE
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [type, setType] = useState(destinationCode?.type ?? "SEA")
  const [code, setCode] = useState(destinationCode?.code ?? "")
  const [name, setName] = useState(destinationCode?.name ?? "")
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!type || !code.trim() || !name.trim()) {
      toast.error("Please select a type, enter a code, and enter a name")
      return
    }

    const payload: DestinationCodePayload = {
      type,
      code: code.trim(),
      name: name.trim(), // Use existing name if editing, or empty string if creating
    }
    setIsSaving(true)
    const toastId = toast.loading(
      destinationCode
        ? "Updating destination code..."
        : "Creating destination code..."
    )

    try {
      if (destinationCode) {
        await updateDestinationCode(String(destinationCode.id), payload)
        await queryClient.invalidateQueries({
          queryKey: ["destination-code", String(destinationCode.id)],
        })
      } else {
        await createDestinationCode(payload)
      }

      await queryClient.invalidateQueries({ queryKey: ["destination-codes"] })
      toast.success(
        `Destination code ${destinationCode ? "updated" : "created"} successfully!`,
        { id: toastId }
      )
      router.push(
        destinationCode
          ? `/destination-codes/${destinationCode.id}`
          : "/destination-codes"
      )
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save destination code",
        { id: toastId }
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="mx-auto space-y-6">
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          className="rounded-md"
          onClick={() =>
            router.push(
              destinationCode
                ? `/destination-codes/${destinationCode.id}`
                : "/destination-codes"
            )
          }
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
            Destination Code Details
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="destination-code-type">Type *</Label>
            <Select
              value={type}
              onValueChange={(value) => value && setType(value)}
            >
              <SelectTrigger
                id="destination-code-type"
                className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
              >
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-neutral-900 text-zinc-100">
                <SelectItem value="SEA">SEA</SelectItem>
                <SelectItem value="AIR">AIR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="destination-code">Code *</Label>
            <Input
              id="destination-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="destination-name">Name *</Label>
            <Input
              id="destination-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
            />
          </div>
        </div>
      </section>
    </form>
  )
}
