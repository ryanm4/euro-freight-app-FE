"use client"

import { StaffDetailsPage } from "../../_components/staff-management"
import { wharfStaffApi } from "@/lib/api/wharf_staff"

export default function WharfStaffDetailsPage() {
  return (
    <StaffDetailsPage
      title="Wharf Staff"
      route="/wharf-staff"
      queryKey="wharf-staff"
      api={wharfStaffApi}
    />
  )
}
