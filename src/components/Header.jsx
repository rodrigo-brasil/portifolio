export default function Header({ content }) {
  const { name, role, navLabel, nav, langSwitch } = content;
  return (
    <header className="header wrap">
      <p className="header__name">
        <strong>{name}</strong> <span>{role}</span>
      </p>
      <nav className="header__nav" aria-label={navLabel}>
        <ul>
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a
        className="header__lang"
        href={langSwitch.href}
        hrefLang={langSwitch.hreflang}
        lang={langSwitch.hreflang}
      >
        {langSwitch.label}
      </a>
    </header>
  );
}
