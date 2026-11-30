"use client"

import { StaffListPage } from "../_components/staff-management"
import { wharfStaffApi } from "@/lib/api/wharf_staff"

export default function WharfStaffPage() {
  return (
    <StaffListPage
      title="Wharf Staff"
      route="/wharf-staff"
      queryKey="wharf-staff"
      api={wharfStaffApi}
    />
  )
}
