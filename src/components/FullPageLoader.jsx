export default function FullPageLoader({ label = "Loading..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="spinner spinner-primary" />
      <span>{label}</span>
    </div>
  );
}
