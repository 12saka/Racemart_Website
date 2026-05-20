import { BRAND, CATEGORIES } from "../../../app/config/constants";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <h3>{BRAND.name}</h3>
        <p>{BRAND.tagline}</p>
      </div>
      <div className="footer-links">
        {CATEGORIES.slice(0, 6).map((category) => (
          <span key={category}>{category}</span>
        ))}
      </div>
      <p>{BRAND.supportEmail}</p>
    </footer>
  );
}
