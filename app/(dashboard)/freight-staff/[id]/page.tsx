"use client"

import { freightStaffApi } from "@/lib/api/freight_staff"
import { StaffDetailsPage } from "../../_components/staff-management"

export default function FreightStaffDetailsPage() {
  return (
    <StaffDetailsPage
      title="Freight Staff"
      route="/freight-staff"
      queryKey="freight-staff"
      api={freightStaffApi}
    />
  )
}
