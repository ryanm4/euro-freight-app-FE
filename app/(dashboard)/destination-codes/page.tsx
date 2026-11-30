"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { DESTINATION_CODE } from "@/modules/destination-codes/types"
import { IconPencil, IconPlus, IconSearch } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"

function parseDestinationCodes(response: unknown): DESTINATION_CODE[] {
  if (Array.isArray(response)) return response as DESTINATION_CODE[]
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as DESTINATION_CODE[]
  }
  throw new Error("Unexpected destination code list response")
}

export default function DestinationCodesPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: async () => parseDestinationCodes(await fetchDestinationCodes()),
  })

  const filteredCodes = useMemo(() => {
    const search = searchValue.trim().toLowerCase()
    if (!search) return data ?? []
    return (data ?? []).filter(
      (item) =>
        item.code.toLowerCase().includes(search) ||
        item.type.toLowerCase().includes(search)
    )
  }, [data, searchValue])

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Destination Codes"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-between gap-6">
        <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search destination codes..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
        </div>
        <Button onClick={() => router.push("/destination-codes/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load destination codes."}
        </p>
      )}

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Code</TableHead>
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
            ) : filteredCodes.length ? (
              filteredCodes.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.code}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/destination-codes/${item.id}`)
                        }
                      >
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          router.push(`/destination-codes/${item.id}/edit`)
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
                  No destination codes found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
