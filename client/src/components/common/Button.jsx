const Button = ({
  children,
  variant = "primary",
  className = "",
  loading = false,
  loadingLabel,
  disabled = false,
  ...props
}) => {
  const base =
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const variants = {
    primary: "bg-brand text-white hover:bg-brand-dark",
    secondary: "bg-brand-light text-brand-dark hover:bg-blue-100/70",
    danger: "bg-danger text-white hover:bg-red-700",
  };

  return (
    <button
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="mr-2 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current/35 border-t-current"
        />
      )}
      {loading && loadingLabel ? loadingLabel : children}
    </button>
  );
};

export default Button;
