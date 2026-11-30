"use client"

import { StaffCreatePage } from "../../_components/staff-management"
import { wharfStaffApi } from "@/lib/api/wharf_staff"

export default function CreateWharfStaffPage() {
  return (
    <StaffCreatePage
      title="Wharf Staff"
      route="/wharf-staff"
      queryKey="wharf-staff"
      api={wharfStaffApi}
    />
  )
}
