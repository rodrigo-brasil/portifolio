import { links } from '../content/links.js';
import { SourceSymbol } from './symbols.jsx';

export default function Hero({ content, lang }) {
  const { title, lead, cvCta, emailCta, facts } = content;
  return (
    <section className="hero wrap" id="top">
      <SourceSymbol />
      <h1>{title}</h1>
      <div className="hero__intro">
        <p className="hero__lead">{lead}</p>
        <p className="actions">
          <a className="button button--primary" href={links.cv[lang]}>
            {cvCta}
          </a>
          <a className="button" href={`mailto:${links.email}`}>
            {emailCta}
          </a>
        </p>
      </div>
      <dl className="title-block" aria-label={facts.label}>
        {facts.rows.map(({ term, value, href }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{href ? <a href={href}>{value}</a> : value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
