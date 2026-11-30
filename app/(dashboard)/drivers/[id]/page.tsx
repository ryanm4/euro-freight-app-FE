"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { fetchClients } from "@/lib/api/clients"
import { fetchDriverById } from "@/lib/api/drivers"
import { UserRole } from "@/lib/enums/user-role"
import { DRIVER_LIST } from "@/modules/drivers/types"
import { useQuery } from "@tanstack/react-query"
import { CLIENT_LIST } from "@/modules/clients/types"
import { useParams, useRouter } from "next/navigation"

const readOnlyFieldClass =
  "h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"

export default function DriverDetailsPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data: driver, isLoading, isError, error } = useQuery<DRIVER_LIST>({
    queryKey: ["driver", id],
    queryFn: () => fetchDriverById(id),
  })
  const {
    data: clientsResponse,
    isLoading: isLoadingClients,
    isError: isClientsError,
    error: clientsError,
  } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  })
  const clients: CLIENT_LIST[] = Array.isArray(clientsResponse)
    ? clientsResponse
    : (clientsResponse?.data ?? [])
  const manufacturer = clients.find(
    (client) =>
      Number(client.type) === UserRole.Supplier &&
      String(client.id) === String(driver?.manufacturer_id)
  )

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={driver ? `Driver #${driver.id}` : `Driver #${id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: "Drivers", href: "/drivers" },
          ]}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push("/drivers")}
        >
          Back
        </Button>
        <Button
          className="rounded-md"
          onClick={() => router.push(`/drivers/${id}/edit`)}
        >
          Edit
        </Button>
      </div>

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
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              Driver Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Driver information for record #{driver.id}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="driver-name">Name</Label>
              <Input
                id="driver-name"
                value={driver.name ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="driver-nic">NIC No</Label>
              <Input
                id="driver-nic"
                value={driver.nic_no ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="manufacturer-name">Manufacturer</Label>
              <Input
                id="manufacturer-name"
                value={
                  isLoadingClients
                    ? "Loading..."
                    : (manufacturer?.name ?? "Unknown manufacturer")
                }
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="driver-contact">Contact Number</Label>
              <Input
                id="driver-contact"
                value={driver.contact_no ?? ""}
                readOnly
                className={readOnlyFieldClass}
              />
            </div>
          </div>
          {isClientsError && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {clientsError instanceof Error
                ? clientsError.message
                : "Failed to load manufacturer name."}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
