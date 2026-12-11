import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "./App.css";
import "./styles/layout.css";
import "./styles/auth.css";
import { AuthProvider } from "./context/AuthProvider";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import InterviewSetup from "./pages/InterviewSetup";
import InterviewSession from "./pages/InterviewSession";
import Results from "./pages/Results";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import AnimatedBackground from "./components/AnimatedBackground";
// Theme last: its tokens and surfaces override the page stylesheets above
import "./styles/backdrop.css";
import "./styles/header.css";
import "./styles/illustrations.css";
import "./styles/theme.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="app-container">
          <AnimatedBackground />

          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            <Route element={<Layout />}>
              <Route element={<ProtectedRoute />}>
                <Route index element={<InterviewSetup />} />
                <Route path="interviews/:id/live" element={<InterviewSession />} />
                <Route path="interviews/:id" element={<Results />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </div>
        <Toaster position="top-right" toastOptions={{ className: "app-toast", duration: 4000 }} />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
