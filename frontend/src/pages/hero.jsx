import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-inner">
        <span className="eyebrow eyebrow-light">Smart civic reporting</span>
        <h1>AI-Powered Public Grievance System</h1>
        <p className="hero-lead">
          Report civic issues easily, track complaints in real time, and let AI
          help build cleaner, smarter communities.
        </p>
        <div className="hero-actions">
          <Link to="/report" className="btn btn-light btn-lg">
            Report an issue
          </Link>
          <Link to="/analysis" className="btn btn-ghost btn-lg">
            View reports
          </Link>
        </div>
      </div>
    </section>
  );
}
