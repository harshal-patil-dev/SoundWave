import { useNavigate } from "react-router-dom";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="empty-library">
      <h1>404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
      <button
        type="button"
        className="primary-pill-btn"
        onClick={() => navigate("/")}
      >
        Back to Home
      </button>
    </div>
  );
}

export default NotFound;
