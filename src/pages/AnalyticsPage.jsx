import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import UnavailableFeaturePage from "../components/UnavailableFeaturePage.jsx";

export default function AnalyticsPage() {
  const { accessToken, account } = useAuth();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  const isAnalyst = account?.role?.trim().toUpperCase() === "ANALYST";

  return (
    <UnavailableFeaturePage
      eyebrow={isAnalyst ? "ANALYTICS · PLANNED" : "ANALYTICS"}
      title="Analytics & Reports"
      description={
        isAnalyst
          ? "The ANALYST role and analytics permission are not verified by the backend."
          : "Analytics are available only after the backend verifies the required permission."
      }
      requirements={[
        "Backend implementation and verification of the ANALYST role and analytics permission.",
        "Authorized APIs for resource views, downloads, popular content, and activity trends.",
        "Documented date-filter parameters and response formats.",
      ]}
      links={[
        { to: "/dashboard", label: "Dashboard" },
        { to: "/library", label: "Digital Library" },
      ]}
    />
  );
}
