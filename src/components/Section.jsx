export default function Section({ id, title, className = '', children }) {
  return (
    <section className={`section wrap ${className}`} id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}
