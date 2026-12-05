import { CLIENT_LIST } from "@/modules/clients/types"

export const hasClientType = (
  client: CLIENT_LIST,
  typeName: string
): boolean =>
  client.client_types?.some(
    (clientType) =>
      clientType.name.trim().toLowerCase() === typeName.toLowerCase()
  ) ?? false

