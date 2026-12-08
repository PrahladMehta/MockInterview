import { Outlet } from "react-router-dom";
import Header from "./Header";

export default function Layout() {
  return (
    <>
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="interview-footer">
        <p>InterviewPro AI © {new Date().getFullYear()} | Advanced Interview Simulation Platform</p>
      </footer>
    </>
  );
}
