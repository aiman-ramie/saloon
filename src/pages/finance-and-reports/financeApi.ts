import { moduleRequests } from "../../moduleApi";
import type { ApiRecord, EmptyInput, NumericInput, Page } from "../../apiClient";

interface ExpenseInput { expense_date: string; category: string; title: string; amount: NumericInput; payment_method: string }
interface ClosingInput { business_date: string; counted_cash: NumericInput; closing_notes?: string }
interface Expense extends ExpenseInput { id: number; status: string }

interface Reads {
  "/expenses": { expenses: Page<Expense>; metrics: ApiRecord; category_bars: ApiRecord[] };
  [path: `/expenses/${number}`]: Expense;
  "/daily-closings": Page<ApiRecord>;
  "/expenses/form-options": ApiRecord;
  "/daily-closings/preview": ApiRecord;
  [path: `/daily-closings/${number}`]: ApiRecord;
  "/reports/finance-overview": { metrics: ApiRecord; finance_daily: Page<ApiRecord>; comparison: ApiRecord | null };
  "/reports/sales-and-collections": { metrics: ApiRecord; invoices: Page<ApiRecord>; comparison: ApiRecord | null };
  "/reports/financial-and-inventory": { metrics: ApiRecord; valuation: Page<ApiRecord> };
  "/reports/service-and-employee": { metrics: ApiRecord; performance: Page<ApiRecord> };
}

interface Writes {
  "/expenses": ExpenseInput;
  [path: `/expenses/${number}`]: ExpenseInput | EmptyInput;
  [path: `/expenses/${number}/finalize`]: EmptyInput;
  [path: `/expenses/${number}/corrections`]: { amount: NumericInput; reason: string };
  "/daily-closings/opening-float": { business_date: string; opening_cash: NumericInput };
  "/daily-closings": ClosingInput;
}

export const { useData: useFinanceData, useSave: useFinanceSave } = moduleRequests<Reads, Writes>();
