import { links } from '../content/links.js';
import Section from './Section.jsx';

export default function Contact({ content }) {
  const { direct } = content;
  return (
    <Section id="contact" title={content.title} className="contact tone-graphite">
      <div className="contact__intro">
        <p>{content.text}</p>
        <p className="contact__email">
          <a href={`mailto:${links.email}`}>{links.email}</a>
        </p>
        <ul className="contact__links" aria-label={content.linksLabel}>
          <li>
            <a href={links.linkedin}>{content.linkedinLabel}</a>
          </li>
          <li>
            <a href={links.github}>{content.githubLabel}</a>
          </li>
        </ul>
      </div>
      <div className="contact__direct tone-cream raised raised--high">
        <h3>{direct.title}</h3>
        <p>{direct.text}</p>
        <a
          className="button button--primary"
          href={`https://wa.me/${links.whatsapp}?text=${encodeURIComponent(direct.whatsappMessage)}`}
        >
          {direct.whatsapp}
        </a>
        <a className="button" href={`mailto:${links.email}?subject=${encodeURIComponent(direct.emailSubject)}`}>
          {direct.email}
        </a>
      </div>
    </Section>
  );
}
