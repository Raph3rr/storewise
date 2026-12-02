import { useState } from "react";

const PasswordInput = ({ label, name, className = "", ...props }) => {
  const [visible, setVisible] = useState(false);
  const inputId = name || "password";

  return (
    <div className="password-input-field">
      {label && <label htmlFor={inputId} className="password-input-label">{label}</label>}
      <div className="password-input-wrap">
        <input id={inputId} name={name} type={visible ? "text" : "password"} className={`password-input ${className}`} {...props} />
        <button
          type="button"
          className="password-visibility-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          title={visible ? "Hide password" : "Show password"}
        >
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" aria-hidden="true">
            {visible ? (
              <>
                <path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
              </>
            ) : (
              <>
                <path d="M3 3l18 18M10.6 6.2c.45-.13.92-.2 1.4-.2 6.2 0 9.5 6 9.5 6a15 15 0 0 1-2.25 2.9M6.1 6.5C3.7 8 2.5 12 2.5 12s3.3 6 9.5 6c.97 0 1.87-.17 2.68-.46" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
};

export default PasswordInput;
