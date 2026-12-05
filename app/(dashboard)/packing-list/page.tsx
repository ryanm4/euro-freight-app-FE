"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { fetchPackingLists } from "@/lib/api/packing_lists"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { getUserType } from "@/hooks/common-hooks"
import { PACKING_LIST } from "@/modules/packing-list/types"
import { IconPlus } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { packingListColumns } from "./_components/packing-list-columns"
import { DataTable } from "./_components/packing-list-table"

export default function PackingListPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")
  const userType = getUserType()
  const packingListType = userType === "admin" ? undefined : userType

  const actions = useMemo(
    () => ({
      onEdit: (id: string) => router.push(`/packing-list/${id}/edit`),
      onDelete: (id: string) => {},
      onView: (id: string) => router.push(`/packing-list/${id}`),
    }),
    [router]
  )

  const {
    data,
    isLoading,
    // error,
  } = useQuery({
    queryKey: ["packing-lists", packingListType],
    queryFn: () => fetchPackingLists(undefined, packingListType),
    refetchOnMount: "always",
    staleTime: 0,
  })

  const { data: destinationCodes = [] } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })

  const columns = useMemo(
    () => packingListColumns(actions, undefined, destinationCodes),
    [actions, destinationCodes]
  )

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Packing List"
        breadcrumbs={[{ title: "Dashboard", href: "/dashboard" }]}
      />
      <div className="flex flex-row justify-end gap-6">
        {/* <div className="relative w-[320px]">
          <IconSearch className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full pl-8"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div> */}
        <Button onClick={() => router.push("/packing-list/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create Packing List
        </Button>
      </div>
      <div className="mt-4">
        <DataTable
          columns={columns}
          data={(data?.data ?? []) as PACKING_LIST[]}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>

    </div>
  )
}
