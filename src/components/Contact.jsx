import { links } from '../content/links.js';
import ContactForm from './ContactForm.jsx';
import Section from './Section.jsx';
import { EarthSymbol } from './symbols.jsx';

export default function Contact({ content }) {
  return (
    <Section id="contact" title={content.title} className="contact">
      <div className="section__body">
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
        <ContactForm content={content.form} />
      </div>
      <EarthSymbol />
    </Section>
  );
}
