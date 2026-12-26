import { screenshots } from '../lib/images.js';
import Section from './Section.jsx';

export default function Projects({ content }) {
  const { title, intro, items, liveLabel, codeLabel } = content;
  return (
    <Section id="projects" title={title}>
      <p className="projects__intro">{intro}</p>
      <ul className="projects">
        {items.map((item) => (
          <li key={item.id}>
            <div className="projects__text">
              <h3>{item.name}</h3>
              <p className="projects__tech">{item.tech}</p>
              <p>{item.text}</p>
              <p className="projects__links">
                <a href={item.liveUrl}>
                  {liveLabel}
                  <span className="visually-hidden">: {item.name}</span>
                </a>
                <a href={item.codeUrl}>
                  {codeLabel}
                  <span className="visually-hidden">: {item.name}</span>
                </a>
              </p>
            </div>
            <img {...screenshots[item.id]} alt={item.imageAlt} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
