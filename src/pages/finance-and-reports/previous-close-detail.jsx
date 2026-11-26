import "../../styles/pages/finance-and-reports/previous-close-detail.css";
import React from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const route = "/finance-and-reports/previous-close-detail";
export const category = "Finance & Reports";
export const title = "Previous Close Detail";

function PreviousCloseDetail() {
  const navigate = useNavigate();

  return (
    <>
      <div className="page-heading"><div><div className="eyebrow">{category}</div><h1>{title}</h1><button className="back-link" type="button" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back to daily closing</button></div></div>
      <section className="panel close-detail-panel">
        <div className="detail-banner"><div className="avatar avatar-large">DC</div><div><span className="panel-kicker">CLOSE CLOSE-2026-11-20</span><h2>Daily cash closing</h2><p>20 Nov 2026 · Closed by Rafiq Ahmad · Demonstration record</p></div><span className="status-pill status-good"><span /> Closed</span></div>
        <div className="stats-grid close-detail-stats">
          {[["Expected cash","PKR 31,200"],["Counted cash","PKR 31,000"],["Variance","-PKR 200"]].map(([label, value]) => <article className="stat-card" key={label}><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>Reconciled close record</small></div></article>)}
        </div>
        <div className="panel-heading"><span className="panel-kicker">METHOD RECONCILIATION</span><h2>Expected vs counted</h2></div>
        <div className="table-wrap"><table><thead><tr>{["Payment method","Expected","Counted","Variance"].map((item) => <th key={item}>{item}</th>)}</tr></thead><tbody>
          <tr><td>Cash</td><td>PKR 31,200</td><td>PKR 31,000</td><td className="stock-negative">-PKR 200</td></tr>
          <tr><td>Card</td><td>PKR 18,500</td><td>PKR 18,500</td><td>PKR 0</td></tr>
          <tr><td>Bank transfer</td><td>PKR 7,000</td><td>PKR 7,000</td><td>PKR 0</td></tr>
        </tbody></table></div>
        <div className="detail-columns close-detail-notes"><div><DetailItem label="Opening float" value="PKR 5,000" /><DetailItem label="Closing notes" value="Cash count was short by PKR 200; reviewed with the shift lead." /></div><div><DetailItem label="Closed at" value="08:12 PM · salon business timezone" /><DetailItem label="Record state" value="Read-only historical close" /></div></div>
      </section>
    </>
  );
}

function DetailItem({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

export default PreviousCloseDetail;
