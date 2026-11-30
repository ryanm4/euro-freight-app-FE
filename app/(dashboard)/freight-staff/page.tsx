"use client"

import { freightStaffApi } from "@/lib/api/freight_staff"
import { StaffListPage } from "../_components/staff-management"

export default function FreightStaffPage() {
  return (
    <StaffListPage
      title="Freight Staff"
      route="/freight-staff"
      queryKey="freight-staff"
      api={freightStaffApi}
    />
  )
}
