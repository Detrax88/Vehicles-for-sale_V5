
import "../css/About.css";
import { useLanguage } from "../contexts/LanguageContext.jsx";

function About() {
  const { t } = useLanguage();

  return (
  <div className="about-page">
    <div className="about-container">
      <h1>{t.aboutTitle}</h1>
      <p>{t.aboutP1}</p>
      <p>{t.aboutP2}</p>
      <p>{t.aboutP3}</p>
      <br />
      <p>
        {t.contactUsAt}{" "}
        <a href="mailto:zspinter@gmail.com">zspinter@gmail.com</a> Zsolt Pinter
      </p>
      <p>
        {t.contactUsAt}{" "}
        <a href="mailto:bvetrab@gmail.com">bvetrab@gmail.com</a> Bulcsu Vetrab
      </p>
      <p>
        {t.contactUsAt}{" "}
        <a href="mailto:kriszszabo@gmail.com">kriszszabo@gmail.com</a> Krisztian Szabo
      </p>
    </div>
  </div>
  );
}

export default About;