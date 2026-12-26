import { links } from '../content/links.js';
import Facts from './Facts.jsx';
import Layers from './Layers.jsx';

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
