// Logotipo: "Yume" con letra de anime y "Track" con letra de manga.
const Logo = ({ className = "" }) => (
  <span className={`whitespace-nowrap leading-none ${className}`}>
    <span className="font-display text-accent">Yume</span>
    <span className="manga text-ink">Track</span>
  </span>
);

export default Logo;
