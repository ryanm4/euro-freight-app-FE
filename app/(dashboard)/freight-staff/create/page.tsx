"use client"

import { freightStaffApi } from "@/lib/api/freight_staff"
import { StaffCreatePage } from "../../_components/staff-management"

export default function CreateFreightStaffPage() {
  return (
    <StaffCreatePage
      title="Freight Staff"
      route="/freight-staff"
      queryKey="freight-staff"
      api={freightStaffApi}
    />
  )
}
