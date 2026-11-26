import "../../styles/pages/salon-settings/subscription-details.css";
import React from "react";

export const route = "/salon-settings/subscription-details";
export const category = "Salon Settings";
export const title = "Subscription Details";

function SubscriptionDetails() {
  const history = [
    ["SUB-203","15 Mar 2026","Professional","Renewed","15 Mar 2027"],
    ["SUB-184","15 Mar 2025","Professional","Renewed","15 Mar 2026"],
  ];

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><p>Current package and subscription history from the salon's authoritative subscription record.</p></div></div>
      <section className="panel subscription-panel">
        <div className="subscription-current"><div><span className="panel-kicker">CURRENT SUBSCRIPTION</span><h2>Professional</h2><p>Brandish Salon · package names only in this preview</p></div><span className="status-pill status-good"><span /> Active</span></div>
        <div className="detail-columns subscription-details">
          <div><DetailItem label="Current package" value="Professional" /><DetailItem label="Status" value="Active" /><DetailItem label="Effective from" value="15 Mar 2026" /></div>
          <div><DetailItem label="Current term ends" value="14 Mar 2027" /><DetailItem label="Renewal managed by" value="Platform Super Admin" /><DetailItem label="Package entitlements" value="Not displayed here" /></div>
        </div>
        <div className="detail-history"><span className="panel-kicker">SUBSCRIPTION HISTORY</span><h3>Recorded subscription events</h3><div className="table-wrap"><table><thead><tr>{["Event ID","Effective date","Package","Event","Term end"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>{history.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div></div>
        <p className="subscription-note">Basic, Professional and Enterprise are package labels. Prices and entitlements are not fabricated in the salon view.</p>
      </section>
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default SubscriptionDetails;
