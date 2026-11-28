import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import UnavailableFeaturePage from "../components/UnavailableFeaturePage.jsx";

export default function ContentManagementPage() {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return (
    <UnavailableFeaturePage
      eyebrow="CONTENT MANAGEMENT · UNAVAILABLE"
      title="Content Management"
      description="No content-management operations are connected. Content Manager is not a confirmed backend role."
      requirements={[
        "Documented create, read, update, and delete resource APIs.",
        "Backend authorization for each content-management operation.",
        "Confirmed request and response schemas, including validation and error behavior.",
      ]}
      links={[
        { to: "/library", label: "Digital Library" },
        { to: "/admin", label: "Admin Dashboard" },
      ]}
    />
  );
}
