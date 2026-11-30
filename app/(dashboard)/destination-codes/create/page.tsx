"use client"

import PageTitleWithBreadcrumb from "@/components/shared/page-title-with-breadcrumb"
import DestinationCodeForm from "../_components/destination-code-form"

export default function CreateDestinationCodePage() {
  return (
    <div className="mt-3 flex flex-1 flex-col gap-4 p-6 pt-0">
      <PageTitleWithBreadcrumb
        title="Create Destination Code"
        breadcrumbs={[
          { title: "Dashboard", href: "/dashboard" },
          { title: "Destination Codes", href: "/destination-codes" },
        ]}
      />
      <div className="mt-4">
        <DestinationCodeForm />
      </div>
    </div>
  )
}
