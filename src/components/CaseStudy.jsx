import { useEffect, useRef } from 'react';

const repeat = (count, render) => Array.from({ length: count }, (_, index) => render(index));

// What stands on each stage of the flow. The three tones are three organizations.
const DRAWINGS = {
  campaigns: ['slate', 'cream', 'stone'].map((tone) => (
    <i key={tone} className={`plate slab tone-${tone}`} />
  )),
  batches: repeat(3, (index) => (
    <i key={index} className="plate slab tone-stone">
      {repeat(3, (message) => (
        <b key={message} />
      ))}
    </i>
  )),
  limit: (
    <i className="plate slab tone-cream">
      {repeat(8, (slot) => (
        <b key={slot} />
      ))}
    </i>
  ),
  provider: (
    <i className="plate slab tone-slate">
      <b />
      <b />
    </i>
  ),
};

// The drawing is complete without the script, which only plays one pass of messages when it is seen.
function Flow({ content }) {
  const ref = useRef(null);
  useEffect(() => {
    const flow = ref.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        flow.classList.add('flow--play');
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(flow);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="flow" ref={ref} role="img" aria-label={content.description}>
      <div className="flow__space">
        {repeat(4, (index) => (
          <i key={index} className="flow__message" />
        ))}
        {content.stages.map(({ id, title }) => (
          <div key={id} className={`flow__stage flow__stage--${id}`}>
            <div className="flow__drawing">{DRAWINGS[id]}</div>
            <p>{title}</p>
          </div>
        ))}
        <p className="flow__retry">
          <span>{content.retry}</span>
        </p>
      </div>
    </div>
  );
}

export default function CaseStudy({ content }) {
  return (
    <section className="case tone-graphite" aria-labelledby="case-title">
      <h4 id="case-title">{content.title}</h4>
      <div className="case__problem">
        <h5>{content.problemTitle}</h5>
        <p>{content.problem}</p>
      </div>
      <Flow content={content.flow} />
      <h5 className="case__steps-title">{content.stepsTitle}</h5>
      <ol className="case__steps">
        {content.steps.map((step) => (
          <li key={step.title}>
            <h6>{step.title}</h6>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="case__result">
        <h5>{content.resultTitle}</h5>
        <p>{content.result}</p>
      </div>
      <div className="case__tools">
        <h5>{content.toolsTitle}</h5>
        <ul className="inline-list">
          {content.tools.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
