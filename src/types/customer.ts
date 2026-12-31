export type CustomerStatus = "lead" | "active" | "inactive";

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CustomerInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  status?: CustomerStatus;
  notes?: string;
}

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  lead: "Potansiyel",
  active: "Aktif",
  inactive: "Pasif",
};
