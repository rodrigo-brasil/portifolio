import { links } from '../content/links.js';
import Facts from './Facts.jsx';

const TONES = { api: 'tone-graphite', web: 'tone-stone', mobile: 'tone-slate' };

// The title drawn as surfaces: web and mobile in front, the API behind both.
// It repeats names from the sections below, so it is hidden from screen readers.
function Layers({ items }) {
  return (
    <div className="layers" aria-hidden="true">
      {items.map((layer) => (
        <div key={layer.id} className={`layer layer--${layer.id} ${TONES[layer.id]}`}>
          <p>{layer.title}</p>
          <ul className={layer.id === 'api' ? 'inline-list' : undefined}>
            {layer.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Hero({ content, lang }) {
  const { title, lead, cvCta, emailCta, availability, layers, facts } = content;
  return (
    <section className="hero" id="top">
      <div className="hero__text">
        <h1>{title}</h1>
        <p className="hero__lead">{lead}</p>
        <p className="actions">
          <a className="button button--primary" href={links.cv[lang]}>
            {cvCta}
          </a>
          <a className="button" href={`mailto:${links.email}`}>
            {emailCta}
          </a>
        </p>
        <p className="hero__availability">{availability}</p>
      </div>
      <Layers items={layers} />
      <Facts content={facts} />
    </section>
  );
}
