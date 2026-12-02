"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  createFlight,
  FlightPayload,
  updateFlight,
} from "@/lib/api/flights"
import { FLIGHT_LIST } from "@/modules/flights/types"
import { useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

const fieldClass =
  "h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

export default function FlightForm({ flight }: { flight?: FLIGHT_LIST }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [flightNumber, setFlightNumber] = useState(flight?.flight_number ?? "")
  const [airline, setAirline] = useState(flight?.airline ?? "")
  const [localAgent, setLocalAgent] = useState(flight?.local_agent ?? "")
  const [isSaving, setIsSaving] = useState(false)

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        if (!flightNumber.trim() || !airline.trim() || !localAgent.trim()) {
          toast.error("Please complete all flight details")
          return
        }

        const payload: FlightPayload = {
          flight_number: flightNumber.trim(),
          airline: airline.trim(),
          local_agent: localAgent.trim(),
        }

        setIsSaving(true)
        const toastId = toast.loading(
          flight ? "Updating flight..." : "Creating flight..."
        )

        try {
          if (flight) {
            await updateFlight(String(flight.id), payload)
            await queryClient.invalidateQueries({
              queryKey: ["flight", String(flight.id)],
            })
            toast.success("Flight updated successfully!", { id: toastId })
            router.push(`/flights/${flight.id}`)
          } else {
            await createFlight(payload)
            toast.success("Flight created successfully!", { id: toastId })
            router.push("/flights")
          }

          await queryClient.invalidateQueries({ queryKey: ["flights"] })
          router.refresh()
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Failed to save flight",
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
            router.push(flight ? `/flights/${flight.id}` : "/flights")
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
          <h2 className="text-sm font-semibold text-zinc-100">Flight Details</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {flight
              ? "Update the flight information"
              : "Enter the details to register a flight"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="flight-number">Flight Number *</Label>
            <Input
              id="flight-number"
              value={flightNumber}
              onChange={(event) => setFlightNumber(event.target.value)}
              placeholder="UL 501"
              required
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="flight-airline">Airline *</Label>
            <Input
              id="flight-airline"
              value={airline}
              onChange={(event) => setAirline(event.target.value)}
              placeholder="SriLankan Airlines"
              required
              className={fieldClass}
            />
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="flight-local-agent">Local Agent *</Label>
            <Input
              id="flight-local-agent"
              value={localAgent}
              onChange={(event) => setLocalAgent(event.target.value)}
              placeholder="Example local agent"
              required
              className={fieldClass}
            />
          </div>
        </div>
      </section>
    </form>
  )
}
