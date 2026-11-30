"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import DriverForm from "../_components/driver-form"

export default function DriverCreatePage() {
  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Create Driver"
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Drivers", href: "/drivers" },
        ]}
      />
      <div className="mt-4">
        <DriverForm />
      </div>
    </div>
  )
}
