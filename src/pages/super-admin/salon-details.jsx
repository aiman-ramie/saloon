import "../../styles/pages/super-admin/salon-details.css";
import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

export const route = "/super-admin/salon-details";
export const category = "Super Admin";
export const title = "Salon Details";

function SalonDetails() {
  const navigate = useNavigate();
  const history = [
    ["SUB-203","15 Mar 2026","Professional","Renewal","15 Mar 2027"],
    ["SUB-184","15 Mar 2025","Professional","Renewal","15 Mar 2026"],
  ];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to registered salons</button></div><Link className="button button-primary" to="/super-admin/renew-subscription-and-change-package">Renew / change package</Link></div>
      <section className="panel salon-platform-detail">
        <div className="detail-banner"><div className="avatar avatar-large">BS</div><div><span className="panel-kicker">SALON S-042</span><h2>Brandish Salon</h2><p>Platform tenant · Lahore · Demonstration record</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <div className="detail-columns">
          <div><span className="panel-kicker">SALON CONTACT</span><DetailItem label="Owner" value="Ayesha Khan" /><DetailItem label="Phone" value="+92 300 123 4567" /><DetailItem label="Email" value="hello@brandishsalon.com" /><DetailItem label="Location" value="Gulberg III, Lahore" /></div>
          <div><span className="panel-kicker">CURRENT SUBSCRIPTION</span><DetailItem label="Package" value="Professional" /><DetailItem label="Status" value="Active" /><DetailItem label="Term starts" value="15 Mar 2026" /><DetailItem label="Expires" value="14 Mar 2027" /></div>
        </div>
        <div className="detail-history"><span className="panel-kicker">SUBSCRIPTION EVENT HISTORY</span><h3>Recorded changes</h3><div className="table-wrap"><table><thead><tr>{["Event ID","Effective date","Package","Event type","Term end"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{history.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div></div>
        <p className="platform-safety-note">Platform administration does not impersonate tenant users. Package values are read from subscription history; pricing and entitlements are not shown here.</p>
      </section>
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default SalonDetails;
