import { moduleRequests } from "../../moduleApi";
import type { ApiRecord, EmptyInput, NumericInput, Page } from "../../apiClient";

export interface CustomerInput { full_name: string; mobile: string; gender?: string | null; notes?: string | null }
export interface Customer extends CustomerInput { id: number; salon_id: number }
export interface AppointmentInput { customer_id: number; employee_id: number; chair_id: number; service_ids: number[]; starts_at: string }

interface Reads {
  "/customers": Page<Customer>;
  [path: `/customers/${number}`]: Customer;
  [path: `/customers/${number}/history`]: { customer: Customer; visits: Page<ApiRecord> };
  "/appointments": Page<ApiRecord>;
  "/appointments/reminders": Page<ApiRecord>;
  "/front-desk/dashboard": { appointments: Page<ApiRecord>; chairs: ApiRecord[]; metrics: ApiRecord; currency: string };
  "/front-desk/live-floor": { chairs: ApiRecord[]; upcoming_reservations: Page<ApiRecord> };
  "/visits": Page<ApiRecord>;
  "/front-desk/form-options": ApiRecord;
  "/appointments/available-staff": { id: number; name: string; role: string }[];
  [path: `/appointments/${number}`]: ApiRecord;
  "/visits/assignment-options": ApiRecord;
  [path: `/visits/${number}`]: ApiRecord;
  [path: `/tickets/${number}`]: ApiRecord;
  [path: `/tickets/${number}/checkout`]: { payment_method: string; reference?: string };
}

interface Writes {
  "/customers": CustomerInput;
  [path: `/customers/${number}`]: CustomerInput;
  "/appointments": AppointmentInput;
  [path: `/appointments/${number}`]: AppointmentInput;
  [path: `/appointments/${number}/cancel`]: EmptyInput;
  [path: `/appointments/${number}/check-in`]: EmptyInput;
  [path: `/appointments/${number}/reminder`]: { outcome: "contacted" | "no_response" };
  "/visits/walk-in": { customer_id: NumericInput };
  "/visits/assign-service": { visit_id?: NumericInput; customer_id?: NumericInput; employee_id: NumericInput; chair_id: NumericInput; service_ids: NumericInput[]; starts_at?: string };
  [path: `/visits/${number}/left-without-service`]: EmptyInput;
  [path: `/tickets/${number}/checkout`]: ApiRecord;
}

export const { useData: useFrontDeskData, useSave: useFrontDeskSave } = moduleRequests<Reads, Writes>();
