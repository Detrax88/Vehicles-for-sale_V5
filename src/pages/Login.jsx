import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";
import "../css/Login.css";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";

const EMPTY_FORM = {
  username: "",
  password: "",
};

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setServerError(null);
  };

  const validate = () => {
    const newErrors = {};

    if (form.username.trim().length === 0) {
      newErrors.username = "usernameRequired";
    }

    if (form.password.length === 0) {
      newErrors.password = "passwordRequired";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const { ok, status, data } = await loginUser({
        username: form.username.trim(),
        password: form.password,
      });

      if (ok) {
        // SimpleJWT: access + refresh token
        login(data.access, data.refresh, form.username.trim());
        navigate("/");
        return;
      }

      if (status === 401) {
        setServerError({ key: "invalidCredentials" });
        return;
      }

      // Egyéb hibák: a szerver tényleges üzenetének megjelenítése
      const messages = Object.entries(data).map(([key, value]) => {
        const text = Array.isArray(value) ? value.join(" ") : String(value);
        return key === "detail" ? text : `${key}: ${text}`;
      });

      setServerError(
        messages.length > 0
          ? { raw: messages.join(" ") }
          : { key: "loginFailed", status }
      );
    } catch {
      setServerError({ key: "serverConnectionError" });
    } finally {
      setLoading(false);
    }
  };

  const renderServerError = () => {
    if (!serverError) return null;
    if (serverError.raw) return serverError.raw;
    if (serverError.key === "loginFailed") {
      return t.loginFailed(serverError.status);
    }
    return t[serverError.key];
  };

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <h1>{t.login}</h1>

        <label htmlFor="login-username">{t.username}</label>
        <input
          id="login-username"
          name="username"
          type="text"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          className={errors.username ? "input-error" : ""}
        />
        {errors.username && <p className="error-text">{t[errors.username]}</p>}

        <label htmlFor="login-password">{t.password}</label>
        <input
          id="login-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          className={errors.password ? "input-error" : ""}
        />
        {errors.password && <p className="error-text">{t[errors.password]}</p>}

        <label className="show-password">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
          {t.showPassword}
        </label>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? t.loggingIn : t.login}
        </button>

        {serverError && <p className="error-text">{renderServerError()}</p>}

        <p className="form-footer">
          {t.noAccountYet} <Link to="/register">{t.registerHere}</Link>
        </p>
      </form>
    </div>
  );
}