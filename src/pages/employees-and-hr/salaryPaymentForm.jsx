import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import { employeeRow } from "./hrApi";
import { useHrData, useHrSave } from "./hrApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { confirmAction } from "../../components/feedback.js";

export default function SalaryPaymentFormPage() {
  const [searchParams] = useSearchParams();
  const options = useHrData("/employees/options");
  const paymentId = searchParams.get("paymentId");
  const employeeId = searchParams.get("employeeId");
  const month = searchParams.get("month");
  const history = useHrData(paymentId && employeeId && month ? "/salary-payments" : null, {
    employee_id: employeeId ?? "", salary_month: month ?? "", per_page: 1,
  });
  if (!options.data) return <SettingsLoad result={options} />;
  if (paymentId && history.loading) return <SettingsLoad result={history} />;
  const payment = history.data?.data.find((row) => String(row.id) === paymentId);
  if (paymentId && !payment) return <p role="alert">{history.error ?? "Salary payment not found."}</p>;
  return <SalaryPaymentForm key={searchParams.toString()} options={options.data} payment={payment}
    initialEmployee={employeeId} initialMonth={month} />;
}

function SalaryPaymentForm({ options, payment, initialEmployee, initialMonth }) {
  const navigate = useNavigate();
  const employees = options.employees.map(employeeRow);
  if (payment && !employees.some((employee) => employee.id === payment.employee_id)) {
    employees.push(employeeRow({ id: payment.employee_id, name: payment.employee_name }));
  }
  const paymentComplete = Boolean(payment);
  const [employeeId, setEmployeeId] = useState(String(payment?.employee_id ?? initialEmployee ?? employees[0]?.id ?? ""));
  const [month, setMonth] = useState(payment?.salary_month ?? initialMonth ?? options.today.slice(0, 7));
  const [method, setMethod] = useState(payment?.payment_method ?? "cash");
  const [drawerCash, setDrawerCash] = useState(Boolean(payment?.drawer_cash));
  const [reference, setReference] = useState(payment?.reference ?? "");
  const { save, pending } = useHrSave();
  const preview = useHrData(!payment && employeeId && month ? "/salary-payments/preview" : null, {
    employee_id: employeeId, salary_month: month,
  });
  const backPath = employeeId ? `/employees-and-hr/employee-profile/${employeeId}` : "/employees-and-hr/employee-directory";
  const salary = payment?.amount ?? preview.data?.amount;

  async function submit(event) {
    event.preventDefault();
    if (paymentComplete || pending || !preview.data) return;
    const fields = { employee_id: employeeId, salary_month: month, payment_method: method,
      drawer_cash: method === "cash" && drawerCash, reference };
    if (!await confirmAction({ title: "Record salary payment?", message: `Save the payroll record for ${month}?` })) return;
    void save("post", "/salary-payments", fields, "Salary payment recorded.",
      () => navigate(backPath, { replace: true }));
  }

  return (
    <div className="fd-dashboard fd-workflow-page ehr-page">
      <FrontDeskHeader title={paymentComplete ? "Salary payment details" : "Record salary payment"} exportReady={Boolean(payment)}>
        <Link className="fd-control" to="/services-and-inventory/create-service">
          <SalonIcon name="scissors" />Add service
        </Link>
        <Link className="fd-control" to="/services-and-inventory/product-form">
          <SalonIcon name="box" />Add product
        </Link>
      </FrontDeskHeader>
      <Link className="fd-back-link" to={backPath}>
        <SalonIcon name="back" />Back to employee profile
      </Link>
      <form className="fd-card fd-page-panel fd-form-panel" onSubmit={submit}>
        <h2 className="fd-section-title">Payment details</h2>
        <div className="fd-form-grid">
          <div className="fd-field floating-field si-floating-select">
            <label htmlFor="salary-payment-employee">Employee <span className="fd-required">*</span></label>
            <select className="fd-input" id="salary-payment-employee" name="employeeId" value={employeeId} required disabled={paymentComplete}
              onChange={(event) => {
                setEmployeeId(event.target.value);
                
              }}>
              {employees.map((item) => (
                <option key={item.id} value={item.id}>{item.name} — {item.employeeCode}</option>
              ))}
            </select>
          </div>
          <div className="fd-field">
            <label htmlFor="salary-payment-month">Salary month <span className="fd-required">*</span></label>
            <input className="fd-input" id="salary-payment-month" name="month" type="month" max={options.today.slice(0, 7)} value={month} required disabled={paymentComplete}
              onChange={(event) => { setMonth(event.target.value);  }} />
          </div>
          <div className="fd-field floating-field si-floating-select">
            <label htmlFor="salary-payment-method">Payment method <span className="fd-required">*</span></label>
            <select className="fd-input" id="salary-payment-method" name="method" value={method} required disabled={paymentComplete}
              onChange={(event) => { setMethod(event.target.value);  }}>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank transfer</option>
            </select>
          </div>
          <div className="fd-field ehr-drawer-field">
            <span className="ehr-drawer-label">Drawer cash</span>
            <label className="ehr-checkbox-field" htmlFor="salary-payment-drawer">
              <input id="salary-payment-drawer" name="drawerCash" type="checkbox" checked={method === "cash" && drawerCash} disabled={paymentComplete || method !== "cash"}
                onChange={(event) => { setDrawerCash(event.target.checked);  }} />
              <span>Record cash in the drawer</span>
            </label>
          </div>
          <div className="fd-field ehr-form-full-width floating-field">
            <label htmlFor="salary-payment-reference">Reference (optional)</label>
            <input className="fd-input" id="salary-payment-reference" name="reference" type="text"
              value={reference} placeholder=" " readOnly={paymentComplete}
              onChange={(event) => { setReference(event.target.value);  }} />
          </div>
        </div>
        <section className="ehr-payment-summary" aria-labelledby="salary-summary-title">
          <h2 className="fd-section-title" id="salary-summary-title">Salary summary</h2>
          <div>
            <strong>Fixed salary</strong>
            <div className="ehr-money-input ehr-summary-amount">
              <span>{options.currency}</span>
              <input className="fd-input" aria-label="Fixed salary" type="text" value={salary ?? "—"} readOnly />
            </div>
          </div>
        </section>
        <SettingsLoad result={preview} />
        <div className="fd-form-actions">
          <Link className="fd-control" to={backPath}>Cancel</Link>
          {!paymentComplete && <button className="fd-control fd-primary" type="submit" disabled={pending || !preview.data}>Record payment</button>}
        </div>
      </form>
    </div>
  );
}
