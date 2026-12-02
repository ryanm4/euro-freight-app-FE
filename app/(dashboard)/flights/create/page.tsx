"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import FlightForm from "../_components/flight-form"

export default function FlightCreatePage() {
  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Create Flight"
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Flights", href: "/flights" },
        ]}
      />
      <div className="mt-4">
        <FlightForm />
      </div>
    </div>
  )
}
