import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import FrontDeskHeader from "../../layout/FrontDeskHeader.jsx";
import SalonIcon from "../../components/SalonIcon.jsx";
import CardCarousel from "../../components/CardCarousel.jsx";
import { useFrontDeskData, useFrontDeskSave } from "./frontDeskApi";
import SettingsLoad from "../../components/SettingsLoad.jsx";
import { showToast } from "../../components/feedback.js";


export default function BookServicePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const appointmentId = params.get("appointment");
  const linkedCustomerId = appointmentId ? null : params.get("customer");
  const [selectedCustomerId, setCustomer] = useState("");
  const customerId = linkedCustomerId ?? selectedCustomerId;
  const [employeeId, setEmployee] = useState("");
  const [chairId, setChair] = useState("");
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [createdCustomer, setCreatedCustomer] = useState(null);
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerMobile, setNewCustomerMobile] = useState("");
  const edit = useFrontDeskData(appointmentId ? `/appointments/${appointmentId}` : null);
  const initialCustomer = useFrontDeskData(linkedCustomerId ? `/customers/${linkedCustomerId}` : null);
  const options = useFrontDeskData("/front-desk/form-options", linkedCustomerId ? {} : { all_customers: 1 });
  const { save, pending } = useFrontDeskSave();
  useEffect(() => {
    if (!edit.data) return;
    const booking = edit.data;
    setCustomer(String(booking.customer_id));
    setEmployee(String(booking.employee_id));
    setChair(booking.chair_id == null ? "" : String(booking.chair_id));
    setDate(booking.starts_at.slice(0, 10));
    setTime(booking.starts_at.slice(11, 16));
    setSelectedServices(booking.services.map((service) => service.service_id));
  }, [edit.data]);

  const services = options.data?.services ?? [];
  const staffParams = { starts_at: `${date}T${time}` };
  if (appointmentId) staffParams.appointment_id = appointmentId;
  selectedServices.forEach((id, index) => { staffParams[`service_ids[${index}]`] = id; });
  const canCheckStaff = Boolean(date && time && selectedServices.length);
  const staff = useFrontDeskData(canCheckStaff ? "/appointments/available-staff" : null, staffParams);
  const employees = staff.data ?? [];
  const employee = employees.find(({ id }) => String(id) === employeeId);
  const checkingStaff = canCheckStaff && !staff.data && !staff.error;
  let staffPrompt = "Select available staff";
  if (!selectedServices.length) staffPrompt = "Select a service first";
  else if (!time && !date) staffPrompt = "Choose a time and date";
  else if (!time) staffPrompt = "Choose a time";
  else if (!date) staffPrompt = "Choose a date";
  else if (checkingStaff) staffPrompt = "Checking staff availability…";
  else if (staff.error) staffPrompt = "Could not load available staff";
  else if (!employees.length) staffPrompt = "No staff available for this time";

  useEffect(() => {
    if (staff.data && employeeId && !employee) setEmployee("");
  }, [staff.data, employee, employeeId]);
  const chairs = options.data?.chairs ?? [];
  const customers = options.data?.customers?.data ?? [];
  const term = search.trim().toLowerCase();
  const mobileTerm = term.replace(/[^0-9]/g, "");
  const matches = customers.filter(({ full_name, mobile }) => full_name.toLowerCase().includes(term)
    || mobile.toLowerCase().includes(term)
    || (/^[+0-9 ()-]+$/.test(term) && mobileTerm && mobile.replace(/[^0-9]/g, "").includes(mobileTerm)));
  const savedCustomer = edit.data?.customer ?? initialCustomer.data ?? createdCustomer;
  const customer = linkedCustomerId ? initialCustomer.data
    : customers.find(({ id }) => String(id) === customerId)
      ?? (String(savedCustomer?.id) === customerId ? savedCustomer : null);
  const canBook = Boolean(customer && employee && !staff.error && chairId && time && date && selectedServices.length
    && (!appointmentId || edit.data));
  const duration = services.filter(({ id }) => selectedServices.includes(id))
    .reduce((sum, service) => sum + Number(service.duration_minutes), 0);

  function toggleService(id) {
    setSelectedServices((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function addCustomer() {
    const fullName = newCustomerName.trim();
    const mobile = newCustomerMobile.trim();
    if (!fullName || !mobile) {
      showToast("Enter the customer name and mobile number.", "error");
      return;
    }

    void save("post", "/customers", { full_name: fullName, mobile }, "Customer added.", (data) => {
      const addedCustomer = data;
      setCreatedCustomer(addedCustomer);
      setCustomer(String(addedCustomer.id));
      setSearch("");
      setNewCustomerName("");
      setNewCustomerMobile("");
      setAddingCustomer(false);
    });
  }

  function submit(event) {
    event.preventDefault();
    if (!canBook) return;
    save(appointmentId ? "patch" : "post", appointmentId ? `/appointments/${appointmentId}` : "/appointments",
      { customer_id: Number(customerId), employee_id: Number(employeeId), chair_id: Number(chairId), service_ids: selectedServices, starts_at: `${date}T${time}` },
      appointmentId ? "Booking updated." : "Booking saved.",
      () => navigate("/front-desk-and-customers/bookings-and-appointments"));
  }

  return (
    <div className="fd-dashboard fd-workflow-page">
      <FrontDeskHeader title={appointmentId ? "Edit booking" : "Book a service"} />
      <SettingsLoad compact result={edit} />
      <SettingsLoad compact result={initialCustomer} />
      <SettingsLoad compact result={options} />
      <form className="fd-book-service-form" onSubmit={submit} autoComplete="off">
        <div className="fd-booking-grid">
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading">
              <h2>Customer</h2>
              {!linkedCustomerId && <details className="fd-customer-lookup">
                <summary aria-label="Search customers" title="Search customers"><SalonIcon name="search" size={18} /></summary>
                <label><span className="visually-hidden">Search by name or mobile</span>
                  <input className="fd-input" type="search" placeholder="Search name or mobile" maxLength={120} value={search}
                    onChange={(event) => setSearch(event.target.value)} />
                </label>
              </details>}
            </header>
            {!linkedCustomerId && <p className="fd-panel-hint">Select an existing customer or add a new customer without leaving this booking.</p>}
            <div className={"fd-field" + (linkedCustomerId ? " floating-field" : " floating-field si-floating-select")}>
              <label htmlFor="booking-customer">{!linkedCustomerId && options.loading ? "Loading customers…" : !linkedCustomerId && !matches.length ? "No matching customers" : "Customer"} <span className="fd-required">*</span></label>
              {linkedCustomerId ? (
                <input className="fd-input" id="booking-customer" type="text" readOnly
                  value={customer?.full_name ?? (initialCustomer.loading ? "Loading customer…" : "Customer unavailable")} placeholder=" " />
              ) : <select className="fd-input" id="booking-customer" name="customer_id" required value={customerId}
                onChange={(event) => setCustomer(event.target.value)}>
                <option value="" disabled hidden />
                {customer && !matches.some(({ id }) => id === customer.id)
                  && <option value={customer.id}>{customer.full_name} · {customer.mobile}</option>}
                {matches.map(({ id, full_name, mobile }) => <option key={id} value={id}>{full_name} · {mobile}</option>)}
              </select>}
            </div>
            <div className="fd-field floating-field">
              <label htmlFor="booking-customer-mobile">Customer mobile</label>
              <input className="fd-input" id="booking-customer-mobile" name="customerMobile" type="tel"
                placeholder=" " value={customer?.mobile ?? ""} readOnly />
            </div>
            {!linkedCustomerId && !appointmentId && <div className="fd-quick-customer">
              <button className="fd-control" type="button" aria-expanded={addingCustomer}
                onClick={() => setAddingCustomer((current) => !current)}>
                {addingCustomer ? "Cancel new customer" : "Add new customer"}
              </button>
              {addingCustomer && <div className="fd-quick-customer-form">
                <h3>New customer details</h3>
                <div className="fd-form-grid">
                  <div className="fd-field floating-field">
                    <label htmlFor="new-booking-customer-name">Full name <span className="fd-required">*</span></label>
                    <input className="fd-input" id="new-booking-customer-name" type="text" maxLength={120} required
                      value={newCustomerName} onChange={(event) => setNewCustomerName(event.target.value)} placeholder=" " />
                  </div>
                  <div className="fd-field floating-field">
                    <label htmlFor="new-booking-customer-mobile">Mobile <span className="fd-required">*</span></label>
                    <input className="fd-input" id="new-booking-customer-mobile" type="tel" maxLength={30} required
                      value={newCustomerMobile} onChange={(event) => setNewCustomerMobile(event.target.value)} placeholder=" " />
                  </div>
                </div>
                <div className="fd-form-actions">
                  <button className="fd-control fd-primary" type="button" disabled={pending} onClick={addCustomer}>
                    {pending ? "Saving customer…" : "Add and select customer"}
                  </button>
                </div>
              </div>}
            </div>}
            <h2 className="fd-section-title fd-subsection-title">Service selection</h2>
            <p className="fd-panel-hint">Choose one or more services for this booking.</p>
            <CardCarousel label="services" className="fd-service-options fd-booking-service-grid">
              {services.map((service) => (
                <label key={service.id} className={`fd-choice-card${selectedServices.includes(service.id) ? " is-selected" : ""}`}>
                  <input name="service_ids[]" type="checkbox" value={service.id} checked={selectedServices.includes(service.id)} onChange={() => toggleService(service.id)} />
                  <div className="fd-booking-service-content">
                    <strong>{service.name}</strong>
                    <div className="fd-booking-service-meta">
                      <span className="fd-booking-service-price">{options.data?.currency} {service.base_price}</span>
                      <span className="fd-booking-service-duration"><SalonIcon name="clock" size={14} />{service.duration_minutes} min</span>
                    </div>
                  </div>
                </label>
              ))}
            </CardCarousel>
          </section>
          <section className="fd-card fd-page-panel">
            <header className="fd-card-heading"><h2>Staff, chair & availability</h2></header>
            <p className="fd-panel-hint">Select services, then choose a time and date to see who is available.</p>
            <div className="fd-field">
              <label htmlFor="booking-time">Time <span className="fd-required">*</span></label>
              <input className="fd-input" id="booking-time" name="time" type="time" value={time}
                onChange={(event) => setTime(event.target.value)} required />
            </div>
            <div className="fd-field">
              <label htmlFor="booking-date">Date <span className="fd-required">*</span></label>
              <input className="fd-input" id="booking-date" name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </div>
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="booking-staff">{staffPrompt === "Select staff" ? "Staff" : staffPrompt} <span className="fd-required">*</span></label>
              <select className="fd-input" id="booking-staff" name="employee_id" required disabled={!employees.length || Boolean(staff.error)}
                aria-busy={checkingStaff} value={employee ? employeeId : ""}
                onChange={(event) => setEmployee(event.target.value)}>
                <option value="" hidden></option>
                {employees.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
              {staff.error && <SettingsLoad compact result={staff} />}
            </div>
            <div className="fd-field floating-field si-floating-select">
              <label htmlFor="booking-chair">Chair <span className="fd-required">*</span></label>
              <select className="fd-input" id="booking-chair" name="chair_id" required value={chairId}
                onChange={(event) => setChair(event.target.value)}>
                <option value="" hidden></option>
                {chairs.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </div>
          </section>
        </div>
        <div className="fd-booking-summary"><span><SalonIcon name="calendar" /> {customer?.full_name ?? "Select customer"} · {employee?.name ?? "Select staff"} · {chairs.find(({ id }) => String(id) === chairId)?.name ?? "Select chair"} · {selectedServices.length} services · {duration} min</span>
          <div><button className="fd-control" type="button" onClick={() => navigate("/front-desk-and-customers/bookings-and-appointments")}>Cancel</button>
            <button className="fd-control fd-primary" type="submit" disabled={pending || !canBook}>{appointmentId ? "Update booking" : "Save booking"}</button></div></div>
      </form>
    </div>
  );
}
