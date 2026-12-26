export default function Facts({ content }) {
  return (
    <dl className="facts" aria-label={content.label}>
      {content.rows.map(({ term, value, href }) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{href ? <a href={href}>{value}</a> : value}</dd>
        </div>
      ))}
    </dl>
  );
}
