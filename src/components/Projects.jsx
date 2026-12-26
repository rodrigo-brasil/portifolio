import { screenshots } from '../lib/images.js';
import Section from './Section.jsx';

export default function Projects({ content }) {
  const { title, intro, items, liveLabel, codeLabel } = content;
  return (
    <Section id="projects" title={title}>
      <div className="section__body">
        <p>{intro}</p>
        <ul className="projects table">
          {items.map((item) => (
            <li key={item.id}>
              <img {...screenshots[item.id]} alt={item.imageAlt} loading="lazy" decoding="async" />
              <div>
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
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
