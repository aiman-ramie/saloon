import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import { moduleRequests } from "../../moduleApi";
import type { ApiRecord, EmptyInput, NumericInput, Page, Query } from "../../apiClient";

interface EmployeeInput { name: string; phone: string; role: string; fixed_monthly_salary?: NumericInput }
export interface Employee extends Omit<EmployeeInput, "fixed_monthly_salary"> {
  id: number;
  active: boolean;
  created_at?: string;
  joining_date?: string | null;
  fixed_monthly_salary?: NumericInput | null;
  login_username?: string | null;
}
interface AttendanceInput { employee_id: NumericInput; status: string }
interface ShiftInput { employee_id: NumericInput; business_date: string; start_time: string | null; end_time: string | null; is_day_off: boolean }
interface LeaveInput { employee_id: NumericInput; starts_at: string; ends_at: string; reason?: string | null }

interface Reads {
  "/employees": { employees: Page<Employee>; metrics: ApiRecord };
  [path: `/employees/${number}`]: Employee;
  "/attendance": Page<ApiRecord>;
  "/shifts": Page<ApiRecord>;
  "/leaves": Page<ApiRecord>;
  "/salary-payments": Page<ApiRecord>;
  "/employees/options": ApiRecord;
  [path: `/employees/${number}/profile`]: ApiRecord;
  [path: `/attendance/${number}`]: ApiRecord;
  [path: `/shifts/${number}`]: ApiRecord;
  [path: `/leaves/${number}`]: ApiRecord;
  "/salary-payments/preview": ApiRecord;
}

interface Writes {
  "/employees": EmployeeInput;
  [path: `/employees/${number}`]: EmployeeInput;
  [path: `/employees/${number}/activate`]: EmptyInput;
  [path: `/employees/${number}/deactivate`]: EmptyInput;
  [path: `/employees/${number}/salary-rates`]: { amount: NumericInput; effective_date: string };
  [path: `/employees/${number}/receptionist-password`]: {
    email?: string; username: string; new_password: string; new_password_confirmation: string;
  };
  "/attendance/bulk": { business_date: string; entries: AttendanceInput[] };
  [path: `/attendance/${number}`]: AttendanceInput & { business_date: string };
  "/shifts": ShiftInput;
  [path: `/shifts/${number}`]: ShiftInput;
  "/leaves": LeaveInput;
  [path: `/leaves/${number}`]: LeaveInput;
  [path: `/leaves/${number}/approve`]: EmptyInput;
  [path: `/leaves/${number}/cancel`]: EmptyInput;
  "/salary-payments": { employee_id: NumericInput; salary_month: string; payment_method: string; drawer_cash: boolean; reference?: string | null };
}

export const { useData: useHrData, useSave: useHrSave } = moduleRequests<Reads, Writes>();

export const hrRoles = ["stylist", "barber", "receptionist"];
export const label = (value?: string | null) => value ? value[0].toUpperCase() + value.slice(1).replaceAll("_", " ") : "—";

export function employeeRow<Row extends Employee>(row: Row) {
  return {
    ...row,
    employeeCode: `EMP-${String(row.id).padStart(3, "0")}`,
    joiningDate: (row.joining_date ?? row.created_at)?.slice(0, 10),
    status: row.active ? "Active" : "Inactive",
    receptionist: row.role === "receptionist" && Boolean(row.active),
    salary: row.fixed_monthly_salary,
  };
}

export function useHrPage<Path extends keyof Reads & string>(path: Path, query: string, page: number, filters: Query = {}) {
  return useHrData(path, { page, per_page: TABLE_PAGE_SIZE, search: query.trim(), ...filters });
}

export function paymentRow<Row extends { employee_id: number; salary_month: string; amount: NumericInput }>(row: Row) {
  return {
    ...row, employeeId: row.employee_id, month: row.salary_month,
    salary: row.amount, paid: row.amount, status: "Paid",
  };
}
