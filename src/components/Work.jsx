import Section from './Section.jsx';
import StackList from './StackList.jsx';

export default function Work({ content }) {
  const { title, main, side } = content;
  return (
    <Section id="work" title={title}>
      <div className="section__body job">
        <h3>
          {main.name} <span className="job__formerly">{main.formerly}</span>
        </h3>
        <p className="meta">
          <span>{main.role}</span>
          <span>{main.period}</span>
          <a href={main.url}>{main.urlLabel}</a>
        </p>
        <p className="job__summary">{main.summary}</p>
        <h4>{main.areasTitle}</h4>
      </div>

      <dl className="areas">
        {main.areas.map((area) => (
          <div key={area.id}>
            <dt>{area.title}</dt>
            <dd>{area.text}</dd>
          </div>
        ))}
      </dl>

      <div className="section__body">
        <StackList label={main.stackLabel} items={main.stack} />
      </div>

      <p className="planned">
        <strong>{side.status}</strong>
        <span>{side.period}</span>
      </p>
      <div className="section__body job">
        <h3>{side.name}</h3>
        <p className="job__summary">{side.summary}</p>
        <ul className="points">
          {side.points.map((point) => (
            <li key={point.title}>
              <h4>{point.title}</h4>
              <p>{point.text}</p>
            </li>
          ))}
        </ul>
        <StackList label={side.stackLabel} items={side.stack} />
        <p className="job__note">{side.note}</p>
      </div>
    </Section>
  );
}
