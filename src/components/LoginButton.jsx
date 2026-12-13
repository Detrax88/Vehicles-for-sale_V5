import "../css/LoginButton.css";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext.jsx";

export default function LoginButton() {
  const { t } = useLanguage();

  return (
    <Link to="/login" className="login-button">
      {t.login}
    </Link>
  );
}