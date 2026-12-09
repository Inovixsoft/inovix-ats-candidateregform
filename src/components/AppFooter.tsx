import { PolicyLink } from './FeedbackProvider';

export function AppFooter() {
  return (
    <footer className="app-footer">
      <span className="footer-copy">&copy; {new Date().getFullYear()} Inovix Software Labs</span>
      <nav className="footer-links" aria-label="Legal">
        <PolicyLink kind="privacy">Privacy Policy</PolicyLink>
        <PolicyLink kind="terms">Terms and Conditions</PolicyLink>
      </nav>
    </footer>
  );
}
