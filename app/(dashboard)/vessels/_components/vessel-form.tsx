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
import { fetchClients } from "@/lib/api/clients"
import {
  createVessel,
  updateVessel,
  VesselPayload,
} from "@/lib/api/vessels"
import { CLIENT_LIST } from "@/modules/clients/types"
import { hasClientType } from "@/modules/clients/utils"
import { VESSEL_LIST } from "@/modules/vessels/types"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"

const fieldClass =
  "h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

export default function VesselForm({ vessel }: { vessel?: VESSEL_LIST }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [code, setCode] = useState(vessel?.code ?? "")
  const [name, setName] = useState(vessel?.name ?? "")
  const [imoNo, setImoNo] = useState(vessel?.imo_no ?? "")
  const [localAgent, setLocalAgent] = useState(vessel?.local_agent ?? "")
  const [isSaving, setIsSaving] = useState(false)

  const {
    data: clientsResponse,
    isLoading: isLoadingClients,
    isError: isClientsError,
  } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })

  const agents = useMemo(() => {
    const clients: CLIENT_LIST[] = Array.isArray(clientsResponse)
      ? clientsResponse
      : (clientsResponse?.data ?? [])
    return clients.filter((client) => hasClientType(client, "Agent"))
  }, [clientsResponse])

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        if (!code.trim() || !name.trim() || !imoNo.trim() || !localAgent.trim()) {
          toast.error("Please complete all vessel details")
          return
        }

        const payload: VesselPayload = {
          code: code.trim(),
          name: name.trim(),
          imo_no: imoNo.trim(),
          local_agent: localAgent.trim(),
        }

        setIsSaving(true)
        const toastId = toast.loading(
          vessel ? "Updating vessel..." : "Creating vessel..."
        )

        try {
          if (vessel) {
            await updateVessel(String(vessel.id), payload)
            await queryClient.invalidateQueries({
              queryKey: ["vessel", String(vessel.id)],
            })
            toast.success("Vessel updated successfully!", { id: toastId })
            router.push(`/vessels/${vessel.id}`)
          } else {
            await createVessel(payload)
            toast.success("Vessel created successfully!", { id: toastId })
            router.push("/vessels")
          }

          await queryClient.invalidateQueries({ queryKey: ["vessels"] })
          router.refresh()
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Failed to save vessel",
            { id: toastId }
          )
        } finally {
          setIsSaving(false)
        }
      }}
      className="mx-auto space-y-6"
    >
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            router.push(vessel ? `/vessels/${vessel.id}` : "/vessels")
          }
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>

      <section className="rounded-md border border-neutral-700 bg-neutral-900 p-6">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-zinc-100">Vessel Details</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {vessel
              ? "Update the vessel information"
              : "Enter the details to register a vessel"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vessel-code">Code *</Label>
            <Input
              id="vessel-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="VES-001"
              required
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vessel-name">Name *</Label>
            <Input
              id="vessel-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Example Vessel"
              required
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vessel-imo">IMO Number *</Label>
            <Input
              id="vessel-imo"
              value={imoNo}
              onChange={(event) => setImoNo(event.target.value)}
              placeholder="9876543"
              required
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vessel-local-agent">Local Agent *</Label>
            <Select
              value={localAgent}
              onValueChange={setLocalAgent}
              disabled={isLoadingClients || isClientsError}
            >
              <SelectTrigger id="vessel-local-agent" className={fieldClass}>
                <SelectValue
                  placeholder={
                    isLoadingClients
                      ? "Loading local agents..."
                      : "Select local agent"
                  }
                />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-neutral-900 text-zinc-100">
                {vessel &&
                  localAgent &&
                  !agents.some((agent) => agent.name === localAgent) && (
                    <SelectItem value={localAgent}>{localAgent}</SelectItem>
                  )}
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.name}>
                    {agent.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isClientsError && (
              <p role="alert" className="text-xs text-destructive">
                Failed to load local agents.
              </p>
            )}
          </div>
        </div>
      </section>
    </form>
  )
}
