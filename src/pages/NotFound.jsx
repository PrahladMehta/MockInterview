import { Link } from "react-router-dom";
import EmptyStateArt from "../components/illustrations/EmptyStateArt";

export default function NotFound() {
  return (
    <div className="empty-page">
      <EmptyStateArt variant="lost" />
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="add-button">
        Back to home
      </Link>
    </div>
  );
}
