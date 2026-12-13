function PageLoader({ label = "Loading page..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="loader-spinner" />
      <p>{label}</p>
    </div>
  );
}

export default PageLoader;
