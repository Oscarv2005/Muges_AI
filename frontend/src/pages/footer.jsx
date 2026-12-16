import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-brand">
            Muges<span>AI</span>
          </div>
          <p className="footer-note">AI-assisted public grievance reporting.</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/report">Report</Link>
          <Link to="/analysis">Analysis</Link>
          <Link to="/support">Support</Link>
        </nav>

        <p className="footer-note">© {new Date().getFullYear()} MugesAI</p>
      </div>
    </footer>
  );
}
