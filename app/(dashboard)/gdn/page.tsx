"use client"

import { DeleteConfirmationDialog } from "@/components/custom/DeleteConfirmationDialog"
import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import { Button } from "@/components/ui/button"
import { fetchDestinationCodes } from "@/lib/api/destination-codes"
import { fetchGDNs } from "@/lib/api/goods_dispatch_notes"
import { GOODS_DELIVER_NOTE } from "@/modules/gdn/types"
import { IconPlus } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { goodsDeliverNoteColumns } from "./_components/gdn-columns"
import { DataTable } from "./_components/gdn-table"
import { getUserType } from "@/hooks/common-hooks"

export default function GDNPage() {
  const router = useRouter()
  const [searchValue, setSearchValue] = useState("")

    const userType = getUserType()
    const gdnType = userType === "admin" ? undefined : userType

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedGDN, setSelectedGDN] = useState<GOODS_DELIVER_NOTE | null>(
    null
  )

  const {
    data,
    isLoading,
    // error,
  } = useQuery({
    queryKey: ["gdns",gdnType],
    queryFn: () => fetchGDNs(undefined,gdnType),
  })

  const { data: destinationCodes = [] } = useQuery({
    queryKey: ["destination-codes"],
    queryFn: fetchDestinationCodes,
  })

  const actions = {
    onEdit: (id: string) => router.push(`/gdn/${id}/edit`),
    onDelete: (id: string) => {
      const gdn = (data?.data as GOODS_DELIVER_NOTE[] | undefined)?.find(
        (item) => item.id === Number(id)
      )
      if (gdn) {
        setSelectedGDN(gdn)
        setDeleteOpen(true)
      }
    },
    onView: (id: string) => router.push(`/gdn/${id}`),
  }

  const columns = goodsDeliverNoteColumns(actions, { destinationCodes })

  const handleDeleteConfirm = async () => {
    if (!selectedGDN) return
  }

  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Goods Dispatched Notes"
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
        <Button onClick={() => router.push("/gdn/create")}>
          <IconPlus className="mr-2 h-4 w-4" /> Create New
        </Button>
      </div>
      <div className="mt-4">
        <DataTable
          columns={columns}
          data={(data?.data ?? []) as GOODS_DELIVER_NOTE[]}
          searchValue={searchValue}
          isLoading={isLoading}
        />
      </div>
      <DeleteConfirmationDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open)
          if (!open) setSelectedGDN(null)
        }}
        itemName={String(selectedGDN?.id)}
        itemType="goods dispatch note"
        onConfirm={() => {
          if (selectedGDN) {
            handleDeleteConfirm()
          }
        }}
      />
    </div>
  )
}
