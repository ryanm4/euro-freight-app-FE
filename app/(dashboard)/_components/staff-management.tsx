"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { STAFF_PAYLOAD, STAFF_RECORD, StaffApi } from "@/modules/staff/types"
import { IconPencil, IconPlus, IconSearch } from "@tabler/icons-react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { FormEvent, useMemo, useState } from "react"
import { toast } from "sonner"

interface StaffResource {
  title: string
  route: string
  queryKey: string
  api: StaffApi
}

function parseStaffList(response: unknown): STAFF_RECORD[] {
  if (Array.isArray(response)) return response as STAFF_RECORD[]
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as STAFF_RECORD[]
  }
  throw new Error("Unexpected staff list response")
}

export function StaffListPage({
  title,
  route,
  queryKey,
  api,
}: StaffResource) {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const { data, isLoading, isError, error } = useQuery({
    queryKey: [queryKey],
    queryFn: async () => parseStaffList(await api.list()),
  })

  const filteredStaff = useMemo(() => {
    const search = searchValue.trim().toLowerCase()
    if (!search) return data ?? []
    return (data ?? []).filter(
      (staff) =>
        staff.name.toLowerCase().includes(search) ||
        staff.contact_no.toLowerCase().includes(search)
    )
  }, [data, searchValue])

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={title}
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-between gap-6">
        <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full pl-8"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
        </div>
        <Button onClick={() => router.push(`${route}/create`)}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : `Failed to load ${title.toLowerCase()}.`}
        </p>
      )}

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact Number</TableHead>
              <TableHead className="w-36">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell colSpan={3}>
                    <div className="h-4 w-full animate-pulse rounded bg-muted" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredStaff.length ? (
              filteredStaff.map((staff) => (
                <TableRow key={staff.id}>
                  <TableCell>{staff.name}</TableCell>
                  <TableCell>{staff.contact_no}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`${route}/${staff.id}`)}
                      >
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`${route}/${staff.id}/edit`)
                        }
                      >
                        <IconPencil className="h-4 w-4" />
                        Edit
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center">
                  No {title.toLowerCase()} found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

interface StaffFormProps extends StaffResource {
  staff?: STAFF_RECORD
}

export function StaffForm({
  title,
  route,
  queryKey,
  api,
  staff,
}: StaffFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [name, setName] = useState(staff?.name ?? "")
  const [contactNo, setContactNo] = useState(staff?.contact_no ?? "")
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim() || !contactNo.trim()) {
      toast.error("Please enter a name and contact number")
      return
    }

    const payload: STAFF_PAYLOAD = {
      name: name.trim(),
      contact_no: contactNo.trim(),
    }
    setIsSaving(true)
    const toastId = toast.loading(
      staff ? `Updating ${title.toLowerCase()}...` : `Creating ${title.toLowerCase()}...`
    )

    try {
      if (staff) {
        await api.update(String(staff.id), payload)
        await queryClient.invalidateQueries({
          queryKey: [queryKey, String(staff.id)],
        })
      } else {
        await api.create(payload)
      }

      await queryClient.invalidateQueries({ queryKey: [queryKey] })
      toast.success(`${title} ${staff ? "updated" : "created"} successfully!`, {
        id: toastId,
      })
      router.push(staff ? `${route}/${staff.id}` : route)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to save ${title.toLowerCase()}`,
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
            router.push(staff ? `${route}/${staff.id}` : route)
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
            {title} Details
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="staff-name">Name *</Label>
            <Input
              id="staff-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="staff-contact">Contact Number *</Label>
            <Input
              id="staff-contact"
              type="tel"
              value={contactNo}
              onChange={(event) => setContactNo(event.target.value)}
              required
              className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
            />
          </div>
        </div>
      </section>
    </form>
  )
}

export function StaffCreatePage(resource: StaffResource) {
  const { title, route } = resource
  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Create ${title}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title, href: route },
        ]}
      />
      <div className="mt-4">
        <StaffForm {...resource} />
      </div>
    </div>
  )
}

export function StaffDetailsPage(resource: StaffResource) {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { data: staff, isLoading, isError, error } = useQuery<STAFF_RECORD>({
    queryKey: [resource.queryKey, id],
    queryFn: () => resource.api.byId(id),
  })

  return (
    <div className="mx-6 mb-6 space-y-5">
      <div className="mt-4">
        <PageTitleWithBreadcrumb
          title={`${resource.title} #${staff?.id ?? id}`}
          breadcrumbs={[
            { title: "Dashboard", href: "/dashboard" },
            { title: resource.title, href: resource.route },
          ]}
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          className="rounded-md"
          onClick={() => router.push(resource.route)}
        >
          Back
        </Button>
        <Button
          className="rounded-md"
          onClick={() => router.push(`${resource.route}/${id}/edit`)}
        >
          Edit
        </Button>
      </div>

      {isLoading ? (
        <p className="p-4 text-sm text-muted-foreground">
          Loading {resource.title.toLowerCase()} details…
        </p>
      ) : isError || !staff ? (
        <p role="alert" className="p-4 text-sm text-destructive">
          {isError
            ? error instanceof Error
              ? error.message
              : `Failed to load ${resource.title.toLowerCase()}.`
            : `${resource.title} not found.`}
        </p>
      ) : (
        <section className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-zinc-100">
              {resource.title} Details
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {resource.title} record #{staff.id}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="staff-name">Name</Label>
              <Input
                id="staff-name"
                value={staff.name ?? ""}
                readOnly
                className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 opacity-100 read-only:cursor-default"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="staff-contact">Contact Number</Label>
              <Input
                id="staff-contact"
                value={staff.contact_no ?? ""}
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

export function StaffEditPage(resource: StaffResource) {
  const { id } = useParams<{ id: string }>()
  const { data: staff, isLoading, isError, error } = useQuery<STAFF_RECORD>({
    queryKey: [resource.queryKey, id],
    queryFn: () => resource.api.byId(id),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title={`Edit ${resource.title} #${staff?.id ?? id}`}
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: resource.title, href: resource.route },
          {
            title: `${resource.title} #${staff?.id ?? id}`,
            href: `${resource.route}/${staff?.id ?? id}`,
          },
        ]}
      />
      <div className="mt-4">
        {isLoading ? (
          <p className="p-4 text-sm text-muted-foreground">
            Loading {resource.title.toLowerCase()} details…
          </p>
        ) : isError || !staff ? (
          <p role="alert" className="p-4 text-sm text-destructive">
            {isError
              ? error instanceof Error
                ? error.message
                : `Failed to load ${resource.title.toLowerCase()}.`
              : `${resource.title} not found.`}
          </p>
        ) : (
          <StaffForm {...resource} staff={staff} />
        )}
      </div>
    </div>
  )
}
