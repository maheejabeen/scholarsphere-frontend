import { Link, Route, Routes } from "react-router-dom";
import AppLayout from "../components/AppLayout.jsx";
import RequireAuth from "../auth/RequireAuth.jsx";
import AboutPage from "../pages/AboutPage.jsx";
import AccountPage from "../pages/AccountPage.jsx";
import AdminDashboardPage from "../pages/AdminDashboardPage.jsx";
import AnalyticsPage from "../pages/AnalyticsPage.jsx";
import AuthPage from "../pages/AuthPage.jsx";
import BookmarksPage from "../pages/BookmarksPage.jsx";
import ContentDetailPage from "../pages/ContentDetailPage.jsx";
import ContentManagementPage from "../pages/ContentManagementPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import ExplorePage from "../pages/ExplorePage.jsx";
import FeaturedPage from "../pages/FeaturedPage.jsx";
import HelpPage from "../pages/HelpPage.jsx";
import HomePage from "../pages/HomePage.jsx";
import LibraryPage from "../pages/LibraryPage.jsx";
import MembershipPage from "../pages/MembershipPage.jsx";
import PlatformPage from "../pages/PlatformPage.jsx";
import PopularPage from "../pages/PopularPage.jsx";
import ReadingHistoryPage from "../pages/ReadingHistoryPage.jsx";
import RecentlyAddedPage from "../pages/RecentlyAddedPage.jsx";
import SubscriptionDetailsPage from "../pages/SubscriptionDetailsPage.jsx";
import SubscriptionPlansPage from "../pages/SubscriptionPlansPage.jsx";
import TeamMemberProfilePage from "../pages/TeamMemberProfilePage.jsx";

function NotFoundPage() {
  return (
    <section className="not-found page-container" aria-labelledby="not-found-title">
      <p className="eyebrow">Page not found</p>
      <h1 id="not-found-title">Page not found.</h1>
      <p className="body-copy">This page does not exist.</p>
      <Link className="button button--primary" to="/">Back to Home</Link>
    </section>
  );
}

/**
 * Route access rules
 *  Public:    Home, About Us + team profiles, Help Center, Platform, Membership, Sign In, Register.
 *  Signed in: Digital Library, resource details, Explore pages, My Learning, Dashboard, Account,
 *             subscription pages, Admin area.
 * The backend enforces the same rules on every API call; these guards only shape the UI.
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/team/:memberSlug" element={<TeamMemberProfilePage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/platform" element={<PlatformPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />

        {/* Signed in */}
        <Route element={<RequireAuth />}>
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/books" element={<LibraryPage typeSlug="books" />} />
          <Route path="/library/journals" element={<LibraryPage typeSlug="journals" />} />
          <Route path="/library/research-papers" element={<LibraryPage typeSlug="research-papers" />} />
          <Route path="/library/learning-resources" element={<LibraryPage typeSlug="learning-resources" />} />
          <Route path="/library/content/:contentId" element={<ContentDetailPage source="backend" />} />
          <Route path="/library/:contentId" element={<ContentDetailPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/featured" element={<FeaturedPage />} />
          <Route path="/recently-added" element={<RecentlyAddedPage />} />
          <Route path="/popular" element={<PopularPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/reading-history" element={<ReadingHistoryPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/subscription/details" element={<SubscriptionDetailsPage />} />
          <Route path="/subscription/plans" element={<SubscriptionPlansPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/content-management" element={<ContentManagementPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
