"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import VesselForm from "../_components/vessel-form"

export default function VesselCreatePage() {
  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Create Vessel"
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Vessels", href: "/vessels" },
        ]}
      />
      <div className="mt-4">
        <VesselForm />
      </div>
    </div>
  )
}
