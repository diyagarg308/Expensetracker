export function Input({
  label,
  type = "text",
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  touched,
  helperText,
  icon,
  required = false,
  disabled = false,
  className = "",
  ...rest
}) {
  const hasError = touched && error;
  const isValid = touched && !error && value;

  return (
    <div className={`reusable-input-group ${hasError ? "has-error" : ""} ${isValid ? "is-valid" : ""} ${className}`}>
      {label && (
        <label className="reusable-label" htmlFor={name}>
          {label} {required && <span className="req-asterisk">*</span>}
        </label>
      )}

      <div className="input-field-wrapper">
        {icon && <span className="input-prefix-icon">{icon}</span>}
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`reusable-input ${icon ? "with-icon" : ""}`}
          {...rest}
        />
        {hasError && <span className="input-validation-badge error-badge">✕</span>}
        {isValid && <span className="input-validation-badge valid-badge">✓</span>}
      </div>

      {hasError ? (
        <span className="field-error-message">⚠ {error}</span>
      ) : helperText ? (
        <span className="field-helper-text">{helperText}</span>
      ) : null}
    </div>
  );
}
