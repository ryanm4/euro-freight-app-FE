"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { fetchVessels } from "@/lib/api/vessels"
import { VESSEL_LIST } from "@/modules/vessels/types"
import { IconPlus, IconSearch } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { vesselColumns } from "./_components/vessel-columns"
import { VesselTable } from "./_components/vessel-table"

function parseVesselList(response: unknown): VESSEL_LIST[] {
  if (Array.isArray(response)) return response as VESSEL_LIST[]
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response &&
    Array.isArray(response.data)
  ) {
    return response.data as VESSEL_LIST[]
  }
  return []
}

export default function VesselsPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["vessels"],
    queryFn: async () => parseVesselList(await fetchVessels()),
  })
  const vessels = useMemo(() => data ?? [], [data])
  const columns = vesselColumns({
    onEdit: (id) => router.push(`/vessels/${id}/edit`),
    onView: (id) => router.push(`/vessels/${id}`),
  })

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Vessels"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-between gap-6">
        <div className="relative w-[320px]">
          <IconSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search vessels..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
        </div>
        <Button onClick={() => router.push("/vessels/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load vessels."}
        </p>
      )}

      <div className="mt-2">
        <VesselTable
          columns={columns}
          data={vessels}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
