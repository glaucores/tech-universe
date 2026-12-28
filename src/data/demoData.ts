export type Incident = {
  id: number;
  customer: string;
  service: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: "Open" | "In progress" | "Resolved";
  minutes_open: number;
};

export const incidents: Incident[] = [
  { id: 1042, customer: "Northwind Retail", service: "Order API", priority: "Critical", status: "Open", minutes_open: 48 },
  { id: 1043, customer: "Contoso Logistics", service: "Warehouse Sync", priority: "High", status: "In progress", minutes_open: 126 },
  { id: 1044, customer: "Fabrikam Stores", service: "Customer Portal", priority: "Medium", status: "Open", minutes_open: 32 },
  { id: 1045, customer: "Northwind Retail", service: "Payment Gateway", priority: "High", status: "Resolved", minutes_open: 210 },
  { id: 1046, customer: "Adventure Works", service: "Stock Service", priority: "Low", status: "Open", minutes_open: 15 },
  { id: 1047, customer: "Contoso Logistics", service: "Order API", priority: "Medium", status: "In progress", minutes_open: 87 }
];