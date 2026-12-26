import { photo } from '../lib/images.js';
import Section from './Section.jsx';

function Entry({ title, org, place, period, text, link }) {
  return (
    <li>
      {period && <p className="entries__period">{period}</p>}
      <div className="entries__body">
        <h4>{title}</h4>
        <p className="meta">
          <span>{org}</span>
          {place && <span>{place}</span>}
        </p>
        {text && <p>{text}</p>}
        {link && (
          <p>
            <a href={link.href}>
              {link.label}
              <span className="visually-hidden">: {title}</span>
            </a>
          </p>
        )}
      </div>
    </li>
  );
}

export default function Background({ content }) {
  const { title, paragraphs, photoAlt, experienceTitle, experience, educationTitle, education } =
    content;
  return (
    <Section id="background" title={title}>
      <div className="section__body">
        <div className="bio">
          <div>
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <img {...photo} alt={photoAlt} loading="lazy" decoding="async" />
        </div>

        <h3>{experienceTitle}</h3>
        <ul className="entries table">
          {experience.map(({ id, role, ...item }) => (
            <Entry key={id} title={role} {...item} />
          ))}
        </ul>

        <h3>{educationTitle}</h3>
        <ul className="entries table">
          {education.map(({ id, ...item }) => (
            <Entry key={id} {...item} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
