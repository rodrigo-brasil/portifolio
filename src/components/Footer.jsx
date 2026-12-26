export default function Footer({ content }) {
  return (
    <footer className="footer tone-graphite">
      <p>{content.copyright}</p>
      <a href={content.sourceUrl}>{content.source}</a>
    </footer>
  );
}
