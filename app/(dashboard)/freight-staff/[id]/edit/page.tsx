"use client"

import { freightStaffApi } from "@/lib/api/freight_staff"
import { StaffEditPage } from "../../../_components/staff-management"

export default function EditFreightStaffPage() {
  return (
    <>
      <StaffEditPage
        title="Freight Staff"
        route="/freight-staff"
        queryKey="freight-staff"
        api={freightStaffApi}
      />
    </>
  )
}
