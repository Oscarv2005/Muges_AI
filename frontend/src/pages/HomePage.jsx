import { Link } from "react-router-dom";
import Hero from "./hero";

const FEATURES = [
  {
    title: "Snap a photo",
    text: "Take a clear photo of the problem with your phone.",
  },
  {
    title: "Instant AI check",
    text: "The model looks for potholes and flags them for faster review.",
  },
  {
    title: "Pin the location",
    text: "Share your location so the team can find the exact spot.",
  },
  {
    title: "Follow the status",
    text: "Every report moves through Submitted, In Progress, and Resolved.",
  },
];

const STEPS = [
  {
    title: "Describe the problem",
    text: "Add a photo, a short description, and optionally your location.",
  },
  {
    title: "Automatic pre-check",
    text: "AI analyzes the photo and suggests a category to speed up triage.",
  },
  {
    title: "Team review",
    text: "Municipal staff verify each report and update its status.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Why MugesAI</span>
            <h2 style={{ marginTop: "1rem" }}>
              Report civic problems in a few simple steps
            </h2>
            <p>
              Designed for citizens who want to get problems fixed, and for
              staff who need clear, organized reports.
            </p>
          </div>

          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <article key={f.title} className="feature-card">
                <span className="feature-index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2 style={{ marginTop: "1rem" }}>From photo to resolution</h2>
          </div>

          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title} className="step">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Spotted a problem on your street?</h2>
              <p>
                Registering takes a minute, and you receive a reference number
                to keep.
              </p>
            </div>
            <Link to="/report" className="btn btn-light btn-lg">
              Register a complaint
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
