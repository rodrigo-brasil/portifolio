import { photo } from '../lib/images.js';
import Section from './Section.jsx';

function Entry({ title, org, place, period, text, link }) {
  return (
    <li>
      {period && <p className="label">{period}</p>}
      <h4>{title}</h4>
      <p className="entries__org">
        <span>{org}</span> {place && <span>{place}</span>}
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
    </li>
  );
}

export default function Background({ content }) {
  const { title, paragraphs, photoAlt, experienceTitle, experience, educationTitle, education } =
    content;
  return (
    <Section id="background" title={title}>
      <div className="history">
        <h3>{experienceTitle}</h3>
        <ul className="entries entries--jobs">
          {experience.map(({ id, role, ...item }) => (
            <Entry key={id} title={role} {...item} />
          ))}
        </ul>
      </div>
      <div className="about">
        <img className="photo" {...photo} alt={photoAlt} loading="lazy" decoding="async" />
        <div className="bio tone-stone raised">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
      <div className="history">
        <h3>{educationTitle}</h3>
        <ul className="entries">
          {education.map(({ id, ...item }) => (
            <Entry key={id} {...item} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
