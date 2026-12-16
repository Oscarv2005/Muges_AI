import PageHeader from "./PageHeader";
import GrievanceUpload from "./GrievanceUpload";

export default function ReportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Citizen report"
        title="Register a complaint"
        lead="Tell us about a civic problem in your area. Your complaint is shared with the municipal team."
      />

      <div className="container page-body report-layout">
        <GrievanceUpload />

        <aside className="side-stack">
          <div className="side-card">
            <h3>Before you submit</h3>
            <ul className="checklist">
              <li>The photo clearly shows the problem</li>
              <li>Take it from street level, in daylight if possible</li>
              <li>Describe the exact spot, such as the nearest landmark</li>
              <li>Add your location for a faster response</li>
            </ul>
          </div>

          <div className="side-card note">
            <h3>Urgent hazard?</h3>
            <p>
              Open manholes, exposed wires, or flooding should be reported to
              the emergency helpline first.
            </p>
            <a href="/support" className="text-link">
              See support options →
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
