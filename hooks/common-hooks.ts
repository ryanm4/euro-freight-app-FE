import { CLIENT_TYPES } from "@/config/enum"
import { getUser } from "@/lib/auth"
import { CLIENT_LIST } from "@/modules/clients/types"

export type UserType = "sea" | "air" | "admin"

export function isValidSealNumber(value: string): boolean {
  return /^[A-Za-z]{4}\d{7}$/.test(value)
}

export function isClientUser(): boolean {
  const groups: unknown = getUser()?.groups
  return (
    Array.isArray(groups) &&
    groups.some(
      (group: unknown) =>
        typeof group === "object" &&
        group !== null &&
        "group_name" in group &&
        typeof group.group_name === "string" &&
        group.group_name.trim().toLowerCase() === "client"
    )
  )
}

export function getUserType(): UserType | undefined {
  const groups: unknown = getUser()?.groups
  if (!Array.isArray(groups)) return undefined

  const groupNames = groups.flatMap((group: unknown) => {
    if (
      typeof group !== "object" ||
      group === null ||
      !("group_name" in group)
    ) {
      return []
    }

    const groupName = group.group_name
    return typeof groupName === "string" ? [groupName.trim().toLowerCase()] : []
  })

  const hasAdminGroup = groupNames.includes("admin")
  const hasSeaShipping = groupNames.includes("sea shipping")
  const hasAirShipping = groupNames.includes("air shipping")

  if (hasAdminGroup || (hasSeaShipping && hasAirShipping)) return "admin"
  if (hasSeaShipping) return "sea"
  if (hasAirShipping) return "air"
  return undefined
}

export function getClientTypeBadgeClassName(name: string) {
  switch (name.trim().toLowerCase()) {
    case "client":
      return "border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
    case "supplier":
      return "border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-900/30 dark:text-green-300"
    case "notify party":
      return "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
    case "consignee":
      return "border-violet-200 bg-violet-100 text-violet-800 dark:border-violet-800 dark:bg-violet-900/30 dark:text-violet-300"
    case "forwarder":
      return "border-cyan-200 bg-cyan-100 text-cyan-800 dark:border-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300"
    case "carrier":
      return "border-indigo-200 bg-indigo-100 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300"
    case "agent":
      return "border-orange-200 bg-orange-100 text-orange-800 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
    default:
      return ""
  }
}

export function getLegacyClientTypeName(value: CLIENT_LIST["type"]) {
  if (value === null) return "—"

  const typeKey = Object.entries(CLIENT_TYPES).find(
    ([, typeValue]) => String(typeValue) === String(value)
  )?.[0]

  return typeKey
    ? typeKey
        .replace("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : String(value)
}
