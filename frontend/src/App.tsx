/**
 * FILE: App.tsx
 * PURPOSE: Defines the application's route table and the two shared page layouts. MainLayout renders the navbar, the matched page through Outlet and the contact footer; AuthLayout renders the navbar and the matched page but omits the footer for login and registration. Most pages are public, while /contribute and /myProfile are wrapped in ProtectedRoute and /login and /register in GuestRoute, and an unmatched URL falls through to NotFoundPage.
 * CONTEXT: Router/App composition; it is rendered once by the React entry point inside BrowserRouter and wraps the whole tree in AuthProvider so every screen can read authentication state.
 */

import { Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ExplorePage from "./pages/ExplorePage";
import OpportunityPage from "./pages/OpportunityPage";
import VerifyPage from "./pages/VerifyPage";
import ContributePage from "./pages/ContributePage";
import MyProfilePage from "./pages/MyProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

/**
 * MainLayout
 * Objective: Give content pages a consistent shell with site navigation and a footer.
 * Input: none — it is used as a layout route element and relies on the router's Outlet for the matched child route
 * Output: JSX.Element — Navbar, the current child route's content through Outlet, and Footer
 * Data flow: no API calls in this layout; authentication data reaches Navbar through AuthProvider, while each child page fetches its own data
 */
// Content pages kept the navbar and the contact footer from the EJS layout.
function MainLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

/**
 * AuthLayout
 * Objective: Present authentication screens with the site navbar but without the contact footer, matching the original views.
 * Input: none — it is used as a layout route element and relies on the router's Outlet for the matched child route
 * Output: JSX.Element — Navbar followed by the current child route's content, with no Footer
 * Data flow: no API calls in this layout; its login and register children use the auth context provided above App by AuthProvider
 */
// Login and register had the navbar but no footer in the original views.
function AuthLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

/**
 * App
 * Objective: Map URLs to pages and enforce access rules so visitors see the right screen for each path.
 * Input: none — it reads the current location through the routes declared inside BrowserRouter and relies on AuthProvider for descendant auth wrappers
 * Output: JSX.Element — an AuthProvider containing the route tree with MainLayout and AuthLayout layout routes, protected/guest wrappers, and a catch-all NotFoundPage
 * Data flow: no API calls in App itself; /, /about, /explore, /opportunity/:id and /verify render under MainLayout, /contribute and /myProfile render under MainLayout through ProtectedRoute, /login and /register render under AuthLayout through GuestRoute, and every other path renders NotFoundPage
 */
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/opportunity/:id" element={<OpportunityPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route
            path="/contribute"
            element={
              <ProtectedRoute>
                <ContributePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/myProfile"
            element={
              <ProtectedRoute>
                <MyProfilePage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
        </Route>

        {/* login-jwt.ejs stays a documented legacy view and has no React screen. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}
