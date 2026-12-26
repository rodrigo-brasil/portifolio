import Section from './Section.jsx';

export default function Skills({ content }) {
  return (
    <Section id="skills" title={content.title}>
      <dl className="section__body table">
        {content.groups.map((group) => (
          <div key={group.id}>
            <dt>{group.name}</dt>
            <dd>
              <ul className="inline-list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
