import { LogoMark } from "./Logo";

export default function FullPageLoader({ label = "Loading..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <LogoMark size={52} />
      <span>{label}</span>
    </div>
  );
}
