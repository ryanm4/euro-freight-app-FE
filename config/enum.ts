export const CLIENT_TYPES = {
  CLIENT: 0,
  SUPPLIER: 1,
  FORWARDER: 2,
  CONSIGNEE: 3,
  NOTIFY_PARTY: 4,
}

export const CLIENT_TYPE_OPTIONS = [
  { id: 1, name: "Client" },
  { id: 2, name: "Supplier" },
  { id: 3, name: "Notify Party" },
  { id: 4, name: "Consignee" },
  { id: 5, name: "Forwarder" },
  { id: 6, name: "Carrier " },
  { id: 7, name: "Agent" },
] as const

export const port_codes = [
  // SEA Ports
  {
    id: 0,
    type: "SEA",
    code: "LKCMB-Colombo, Sri Lanka",
  },
  {
    id: 1,
    type: "SEA",
    code: "USNYC-New York, NY USA",
  },
  {
    id: 2,
    type: "SEA",
    code: "USORF-Norfolk, VA USA",
  },
  {
    id: 3,
    type: "SEA",
    code: "USLUI-Louisville, KY USA",
  },
  {
    id: 4,
    type: "SEA",
    code: "USCVG-Cincinnati, OH USA",
  },

  // AIR Ports
  {
    id: 5,
    type: "AIR",
    code: "CMB-Colombo, Sri Lanka",
  },
  {
    id: 6,
    type: "AIR",
    code: "NYC-New York, NY USA",
  },
  {
    id: 7,
    type: "AIR",
    code: "ORF-Norfolk, VA USA",
  },
  {
    id: 8,
    type: "AIR",
    code: "SDF-Louisville, KY USA",
  },
  {
    id: 9,
    type: "AIR",
    code: "CVG-Cincinnati, OH USA",
  },
  {
    id: 10,
    type: "AIR",
    code: "BNA-Nashville, TN USA",
  },
]
