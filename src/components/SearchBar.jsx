import { useLanguage } from "../contexts/LanguageContext.jsx";

function SearchBar({ sc }) {
  const { t } = useLanguage();

  return (
    <div className="search-bar">
      <input
        type="text"
        className="search-input"
        onChange={(e) => sc(e.target.value)}
        placeholder={t.searchPlaceholder}
      />
    </div>
  );
}

export default SearchBar;