"use client"

import { StaffEditPage } from "../../../_components/staff-management"
import { wharfStaffApi } from "@/lib/api/wharf_staff"

export default function EditWharfStaffPage() {
  return (
    <StaffEditPage
      title="Wharf Staff"
      route="/wharf-staff"
      queryKey="wharf-staff"
      api={wharfStaffApi}
    />
  )
}
