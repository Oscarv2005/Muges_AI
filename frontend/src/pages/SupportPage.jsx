import { Link } from "react-router-dom";
import PageHeader from "./PageHeader";

// Replace these descriptions with your city's real contact details
const CONTACTS = [
  {
    tag: "Emergency",
    tone: "tag-danger",
    title: "Urgent hazards",
    text: "Open manholes, exposed wires, flooding, or a road blocked to traffic. Call your municipal emergency helpline first.",
  },
  {
    tag: "Complaints",
    tone: "tag-info",
    title: "Register a complaint",
    text: "Non-urgent problems such as potholes, garbage, broken streetlights, or blocked drains can be registered online.",
    action: { to: "/report", label: "Register a complaint" },
  },
  {
    tag: "Follow up",
    tone: "tag-ok",
    title: "Questions about a report",
    text: "Quote your reference number when you contact the municipal office, so staff can find your complaint quickly.",
  },
];

const FAQS = [
  {
    q: "Can I track my complaint online?",
    a: "Keep the reference number shown after you submit. Online status tracking for citizens is not available yet, so contact the municipal office with the number.",
  },
  {
    q: "Is my location required?",
    a: "No. Location is recommended because it helps the team reach the spot faster. You can also describe the nearest landmark instead.",
  },
  {
    q: "What does the AI check do?",
    a: "The model looks for potholes in your photo to speed up review. Its result is a suggestion, and municipal staff verify every report.",
  },
  {
    q: "Which photos work best?",
    a: "Clear, well-lit photos taken at street level, showing the problem and enough of the road or footpath around it.",
  },
];

export default function SupportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="How can we help?"
        lead="Find emergency contacts, how to register a complaint, and answers to common questions."
      />

      <div className="container page-body">
        <div className="contact-grid">
          {CONTACTS.map((c) => (
            <article key={c.title} className="contact-card">
              <span className={`tag ${c.tone}`}>{c.tag}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              {c.action && (
                <Link to={c.action.to} className="text-link">
                  {c.action.label} →
                </Link>
              )}
            </article>
          ))}
        </div>

        <div className="section-head">
          <span className="eyebrow">FAQ</span>
          <h2 style={{ marginTop: "1rem" }}>Frequently asked questions</h2>
        </div>

        <div className="faq">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
