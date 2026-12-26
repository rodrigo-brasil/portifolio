import CaseStudy from './CaseStudy.jsx';
import Section from './Section.jsx';

export default function Work({ content }) {
  const { title, main, side } = content;
  return (
    <Section id="work" title={title}>
      <article className="product">
        <header className="product__head">
          <h3>{main.name}</h3>
          <p className="meta">
            <span>{main.formerly}</span>
            <span>{main.role}</span>
            <span>{main.period}</span>
            <a href={main.url}>{main.urlLabel}</a>
          </p>
        </header>
        <p className="product__summary">{main.summary}</p>
        <CaseStudy content={main.caseStudy} />
        <h4 className="product__areas-title">{main.areasTitle}</h4>
        <dl className="areas">
          {main.areas.map((area) => (
            <div key={area.id} className={`area area--${area.id}`}>
              <dt>{area.title}</dt>
              <dd>
                {area.text}
                {area.link && (
                  <a className="area__link" href={area.link.href}>
                    {area.link.label}
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </article>

      <article className="side tone-slate raised">
        <header className="side__head">
          <p className="meta">
            <span>{side.status}</span>
            <span>{side.period}</span>
          </p>
          <h3>{side.name}</h3>
          <p className="side__summary">{side.summary}</p>
        </header>
        <div className="side__body tone-stone raised raised--high">
          <ul className="points">
            {side.points.map((point) => (
              <li key={point.title}>
                <h4>{point.title}</h4>
                <p>{point.text}</p>
              </li>
            ))}
          </ul>
          <p className="side__note">{side.note}</p>
        </div>
      </article>
    </Section>
  );
}
