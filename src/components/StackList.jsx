export default function StackList({ label, items }) {
  return (
    <div className="stack">
      <p className="stack__label">{label}</p>
      <ul className="inline-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
