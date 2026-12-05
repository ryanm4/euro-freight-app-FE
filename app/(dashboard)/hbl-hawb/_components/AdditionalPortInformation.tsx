import { IconPlus, IconTrash } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState } from "react"

interface Port {
  id: number
  port: string
  status: string
  eta: string
}

export default function YourComponent() {
  const [ports, setPorts] = useState<Port[]>([
    { id: 1, port: "", status: "PENDING", eta: "" },
  ])

  const addPort = () => {
    setPorts((prev) => [
      ...prev,
      { id: Date.now(), port: "", status: "PENDING", eta: "" },
    ])
  }

  const removePort = (id: number) => {
    setPorts((prev) => prev.filter((p) => p.id !== id))
  }

  const updatePort = (
    id: number,
    field: "port" | "status" | "eta",
    value: string
  ) => {
    setPorts((prev) =>
      prev.map((port) => (port.id === id ? { ...port, [field]: value } : port))
    )
  }

  return (
    <div className="rounded-md border border-neutral-700 bg-neutral-900 p-5">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">
            Additional Port Information
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Port, status and ETA details.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addPort}
          className="h-8 gap-1.5 text-xs border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:hover:text-white"
        >
          <IconPlus size={13} />
          Add Port
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-3">
          {ports.map((port) => (
            <div
              key={port.id}
              className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto]"
            >
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`port-${port.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  Port
                </Label>
                <Input
                  id={`port-${port.id}`}
                  placeholder="Enter port name"
                  value={port.port}
                  onChange={(e) => updatePort(port.id, "port", e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100 placeholder:text-zinc-600 focus-visible:border-zinc-500 focus-visible:ring-1 focus-visible:ring-zinc-500"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`port-status-${port.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  Status
                </Label>
                <Select
                  value={port.status}
                  onValueChange={(value) =>
                    updatePort(port.id, "status", value)
                  }
                >
                  <SelectTrigger
                    id={`port-status-${port.id}`}
                    className="h-9 w-full rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                  >
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-md border-neutral-700 bg-[#0A0A0A] text-neutral-100">
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                    <SelectItem value="ARRIVED">Arrived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor={`port-eta-${port.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  ETA
                </Label>
                <Input
                  id={`port-eta-${port.id}`}
                  type="datetime-local"
                  value={port.eta}
                  onChange={(e) => updatePort(port.id, "eta", e.target.value)}
                  className="h-9 rounded-md border-zinc-700 bg-[#0A0A0A] text-sm text-zinc-100"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => removePort(port.id)}
                className="mb-0.5 h-9 w-9 shrink-0 border-neutral-300 bg-white text-destructive hover:bg-neutral-100 hover:text-red-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-red-400 dark:hover:bg-neutral-700 dark:hover:text-red-300"
              >
                <IconTrash size={15} />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
