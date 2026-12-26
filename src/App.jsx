import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Work from './components/Work.jsx';
import Skills from './components/Skills.jsx';
import Background from './components/Background.jsx';
import Projects from './components/Projects.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';

export default function App({ content }) {
  return (
    <>
      <a className="skip-link" href="#main">
        {content.skipLink}
      </a>
      <Header content={content.header} />
      <main id="main" tabIndex={-1}>
        <Hero content={content.hero} lang={content.lang} />
        <Work content={content.work} />
        <Skills content={content.skills} />
        <Background content={content.background} />
        <Projects content={content.projects} />
        <Contact content={content.contact} />
      </main>
      <Footer content={content.footer} />
    </>
  );
}
