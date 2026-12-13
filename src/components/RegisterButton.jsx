import "../css/RegisterButton.css";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext.jsx";

export default function RegisterButton() {
  const { t } = useLanguage();

  return (
    <Link to="/register" className="register-button">
      {t.register}
    </Link>
  );
}