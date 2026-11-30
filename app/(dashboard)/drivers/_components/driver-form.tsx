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
  createDriver,
  DriverPayload,
  updateDriver,
} from "@/lib/api/drivers"
import { DRIVER_LIST } from "@/modules/drivers/types"
import { CLIENT_LIST } from "@/modules/clients/types"
import { UserRole } from "@/lib/enums/user-role"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { FormEvent, useMemo, useState } from "react"
import { toast } from "sonner"

const fieldClass =
  "h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"

export default function DriverForm({ driver }: { driver?: DRIVER_LIST }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [name, setName] = useState(driver?.name ?? "")
  const [nicNo, setNicNo] = useState(driver?.nic_no ?? "")
  const [manufacturerId, setManufacturerId] = useState(
    driver ? String(driver.manufacturer_id) : ""
  )
  const [contactNo, setContactNo] = useState(driver?.contact_no ?? "")
  const [isSaving, setIsSaving] = useState(false)

  const {
    data: clientsResponse,
    isLoading: isLoadingClients,
    isError: isClientsError,
  } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })

  const manufacturers = useMemo(() => {
    const clients: CLIENT_LIST[] = Array.isArray(clientsResponse)
      ? clientsResponse
      : (clientsResponse?.data ?? [])
    return clients.filter(
      (client) => Number(client.type) === UserRole.Supplier
    )
  }, [clientsResponse])

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim() || !nicNo.trim() || !contactNo.trim()) {
      toast.error("Please complete all driver details")
      return
    }

    const manufacturer_id = Number(manufacturerId)
    if (!Number.isInteger(manufacturer_id) || manufacturer_id <= 0) {
      toast.error("Please select a manufacturer")
      return
    }

    const payload: DriverPayload = {
      name: name.trim(),
      nic_no: nicNo.trim(),
      manufacturer_id,
      contact_no: contactNo.trim(),
    }

    setIsSaving(true)
    const toastId = toast.loading(
      driver ? "Updating driver..." : "Creating driver..."
    )

    try {
      if (driver) {
        await updateDriver(String(driver.id), payload)
        await queryClient.invalidateQueries({
          queryKey: ["driver", String(driver.id)],
        })
        toast.success("Driver updated successfully!", { id: toastId })
        router.push(`/drivers/${driver.id}`)
      } else {
        await createDriver(payload)
        toast.success("Driver created successfully!", { id: toastId })
        router.push("/drivers")
      }

      await queryClient.invalidateQueries({ queryKey: ["drivers"] })
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save driver",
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
            router.push(driver ? `/drivers/${driver.id}` : "/drivers")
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
            Driver Details
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {driver
              ? "Update the driver's profile information"
              : "Enter the details to register a driver"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-name">Name *</Label>
            <Input
              id="driver-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-nic">NIC No *</Label>
            <Input
              id="driver-nic"
              value={nicNo}
              onChange={(event) => setNicNo(event.target.value)}
              required
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-contact">Contact Number *</Label>
            <Input
              id="driver-contact"
              type="tel"
              value={contactNo}
              onChange={(event) => setContactNo(event.target.value)}
              required
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="driver-manufacturer">Manufacturer *</Label>
            <Select
              value={manufacturerId}
              onValueChange={(value) => value && setManufacturerId(value)}
              disabled={isLoadingClients || isClientsError}
            >
              <SelectTrigger id="driver-manufacturer" className={fieldClass}>
                <SelectValue
                  placeholder={
                    isLoadingClients ? "Loading manufacturers..." : "Select manufacturer"
                  }
                />
              </SelectTrigger>
              <SelectContent className="border-zinc-700 bg-neutral-900 text-zinc-100">
                {driver &&
                  !manufacturers.some(
                    (manufacturer) =>
                      String(manufacturer.id) === manufacturerId
                  ) && (
                    <SelectItem value={manufacturerId}>
                      Manufacturer #{manufacturerId}
                    </SelectItem>
                  )}
                {manufacturers.map((manufacturer) => (
                  <SelectItem
                    key={manufacturer.id}
                    value={String(manufacturer.id)}
                  >
                    {manufacturer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isClientsError && (
              <p role="alert" className="text-xs text-destructive">
                Failed to load manufacturers.
              </p>
            )}
          </div>
        </div>
      </section>
    </form>
  )
}
