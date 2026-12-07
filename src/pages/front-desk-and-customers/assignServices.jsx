import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import SalonIcon from "../../components/SalonIcon.jsx";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";


export default function AssignServicesPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const visitId = params.get("visit");
  const [selected, setSelected] = useState(null);
  const [selectedCustomer, setCustomer] = useState(null);
  const [search, setSearch] = useState("");
  const options = useFrontDeskData("/front-desk/form-options", { search: search.trim() });
  const visit = useFrontDeskData(visitId ? `/visits/${visitId}` : null);
  const { save, pending } = useFrontDeskSave();
  const services = options.data?.services ?? [];
  const booked = visit.data?.booked_services ?? [];
  const serviceOptions = [...services, ...booked.filter((item) => !services.some(({ id }) => id === item.service_id))
    .map((item) => ({ ...item, id: item.service_id, base_price: item.price }))];
  const serviceIds = selected ?? booked.map((item) => item.service_id);
  const chosen = serviceOptions.filter(({ id }) => serviceIds.includes(id));
  const totalDuration = chosen.reduce((sum, item) => sum + Number(item.duration_minutes), 0);
  const matches = options.data?.customers?.data ?? [];
  const customers = selectedCustomer && !matches.some(({ id }) => id === selectedCustomer.id)
    ? [selectedCustomer, ...matches] : matches;
  const [chairId, setChair] = useState(null);
  const [employeeId, setEmployee] = useState("");
  const availabilityParams = visitId ? { visit_id: visitId } : {};
  serviceIds.forEach((id, index) => { availabilityParams[`service_ids[${index}]`] = id; });
  const availability = useFrontDeskData(serviceIds.length && (!visitId || visit.data?.visit.status === "waiting")
    ? "/visits/assignment-options" : null, availabilityParams);
  const chairs = availability.data?.chairs ?? [];
  const employees = availability.data?.employees ?? [];
  const selectedChair = chairs.find(({ id }) => String(id) === (chairId ?? String(visit.data?.booked_chair_id ?? "")));
  const selectedEmployee = employees.find(({ id }) => String(id) === employeeId);
  const assignedCustomer = visit.data?.visit;
  const customer = assignedCustomer ?? selectedCustomer;

  function submit(event) {
    event.preventDefault();
    if (!customer || !selectedChair || !selectedEmployee) return;
    save("post", "/visits/assign-service", {
      customer_id: assignedCustomer?.customer_id ?? selectedCustomer?.id,
      employee_id: selectedEmployee.id, chair_id: selectedChair.id,
      service_ids: serviceIds, ...(visitId ? { visit_id: Number(visitId) } : {}),
    }, "Services assigned.", ({ visit: record }) => navigate(`/front-desk-and-customers/walk-in-details?visit=${record.id}`));
  }

  return (
    <div className="fd-dashboard fd-workflow-page fd-assign-page">
      <FrontDeskHeader title="Add service for customer" />
      <Link className="fd-back-link" to="/front-desk-and-customers/bookings-and-appointments">
        <SalonIcon name="back" /> Back to appointments
      </Link>
      <SettingsLoad compact result={options} />
      <SettingsLoad compact result={visit} />
      <form className="fd-form-stack" autoComplete="off" onSubmit={submit}>
        <section className="fd-card fd-page-panel">
          <header className="fd-section-title fd-assign-heading">
            <h2>Customer</h2>
            {!visitId && <details className="fd-customer-lookup">
              <summary aria-label="Search customers" title="Search customers"><SalonIcon name="search" size={18} /></summary>
              <label><span className="visually-hidden">Search by name or mobile</span>
                <input className="fd-input" type="search" placeholder="Search name or mobile"
                  value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
            </details>}
          </header>
          <div className="fd-form-grid">
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="assigned-customer">Select customer <span className="fd-required">*</span></label>
              <select className="fd-input" id="assigned-customer" name="customer_id" required disabled={Boolean(visitId)}
                value={assignedCustomer?.customer_id ?? selectedCustomer?.id ?? ""}
                onChange={(event) => setCustomer(customers.find(({ id }) => String(id) === event.target.value) ?? null)}>
                <option value="" hidden></option>
                {assignedCustomer ? <option value={assignedCustomer.customer_id}>{assignedCustomer.customer_name}</option>
                  : customers.map(({ id, full_name }) => <option key={id} value={id}>{full_name}</option>)}
              </select>
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="assigned-phone">Phone</label>
              <input className="fd-input" id="assigned-phone" name="phone" type="tel" placeholder=" " value={customer?.mobile ?? ""} readOnly />
            </div>
          </div>
        </section>

        <section className="fd-card fd-page-panel">
          <h2 className="fd-section-title">Select service</h2>
          <div className="fd-service-options fd-service-options-row">
            {serviceOptions.map((item) => <label key={item.id} className={`fd-choice-card${serviceIds.includes(item.id) ? " is-selected" : ""}`}>
              <input name="service_ids[]" type="checkbox" value={item.id} checked={serviceIds.includes(item.id)}
                onChange={() => setSelected(serviceIds.includes(item.id) ? serviceIds.filter((id) => id !== item.id) : [...serviceIds, item.id])} />
              <span><strong>{item.name}</strong><small>{options.data?.currency} {item.base_price} <span aria-hidden="true">|</span> {item.duration_minutes} min</small></span>
            </label>)}
          </div>
        </section>

        <section className="fd-card fd-page-panel">
          <h2 className="fd-section-title">Front desk assignment</h2>
          <SettingsLoad compact result={availability} />
          <div className="fd-form-grid">
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="assigned-chair">{availability.loading ? "Checking chairs…" : !serviceIds.length ? "Select a service first" : chairs.length ? "Chair number" : "No free chairs"} <span className="fd-required">*</span></label>
              <select className="fd-input" id="assigned-chair" name="chair_id" required disabled={!chairs.length}
                value={selectedChair?.id ?? ""} onChange={(event) => setChair(event.target.value)}>
                <option value="" hidden></option>
                {chairs.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="assigned-staff">{availability.loading ? "Checking staff…" : !serviceIds.length ? "Select a service first" : employees.length ? "Assigned staff" : "No staff available"} <span className="fd-required">*</span></label>
              <select className="fd-input" id="assigned-staff" name="employee_id" required disabled={!employees.length}
                value={selectedEmployee?.id ?? ""} onChange={(event) => setEmployee(event.target.value)}>
                <option value="" hidden></option>
                {employees.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
            {visit.data?.booked_starts_at && <>
              <div className="fd-field floating-field">
                <label htmlFor="assigned-booking-time">Original booking time</label>
                <input className="fd-input" id="assigned-booking-time" type="text"
                  value={visit.data.booked_starts_at.replace("T", " ").slice(0, 16)} readOnly  placeholder=" "/>
              </div>
              <div className="fd-field floating-field">
                <label htmlFor="assigned-start-time">Service start</label>
                <input className="fd-input" id="assigned-start-time" type="text" value="Now, when confirmed" readOnly placeholder=" " />
              </div>
            </>}
            <div className="fd-field floating-field">
              <label htmlFor="service-price">Service price ({options.data?.currency ?? "—"})</label>
              <input className="fd-input" id="service-price" name="price" type="text"
                value={chosen.reduce((sum, item) => sum + Number(item.base_price), 0).toLocaleString()} readOnly placeholder=" " />
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="service-duration">Service duration</label>
              <div className="fd-duration-field">
                <input className="fd-input" id="service-duration" name="duration" type="number" value={totalDuration} readOnly  placeholder=" "/>
                <span aria-hidden="true">min</span>
              </div>
            </div>
          </div>
        </section>

        <div className="fd-booking-summary">
          <strong>Total duration: <span>{totalDuration} min</span></strong>
          <div>
            <Link className="fd-control" to="/front-desk-and-customers/bookings-and-appointments">Cancel</Link>
            <button className="fd-control fd-primary" type="submit" disabled={pending || !serviceIds.length || !customer || !selectedChair || !selectedEmployee || (visitId && assignedCustomer?.status !== "waiting")}>Start now</button>
          </div>
        </div>
      </form>
    </div>
  );
}
