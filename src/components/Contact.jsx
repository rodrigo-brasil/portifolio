import { links } from '../content/links.js';
import ContactForm from './ContactForm.jsx';
import Section from './Section.jsx';

export default function Contact({ content }) {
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
      <div className="contact__form tone-cream raised raised--high">
        <ContactForm content={content.form} />
      </div>
    </Section>
  );
}
