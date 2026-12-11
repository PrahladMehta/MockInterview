import { Outlet } from "react-router-dom";
import Header from "./Header";
import VerifyEmailBanner from "./VerifyEmailBanner";
import { LogoMark } from "./Logo";

export default function Layout() {
  return (
    <>
      <Header />
      <VerifyEmailBanner />
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span className="site-footer-brand">
            <LogoMark size={22} />
            InterviewPro
          </span>
          <span>Practice out loud. Improve with every answer.</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
