import { useEffect, useRef } from 'react';

const TONES = { api: 'tone-graphite', web: 'tone-stone', mobile: 'tone-slate' };

const repeat = (count, className) =>
  Array.from({ length: count }, (_, index) => <i key={index} className={className} />);

// Abstract drawings, not product screens: queues, a table and a conversation.
const DRAWINGS = {
  api: repeat(5, 'lane'),
  web: repeat(5, 'row'),
  mobile: repeat(4, 'bubble'),
};

// Turns the scene a little towards the pointer. Touch and reduced motion keep it still.
function useTilt() {
  const ref = useRef(null);
  useEffect(() => {
    const scene = ref.current;
    const area = scene.closest('.hero');
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame;
    const turn = (x, y) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene.style.setProperty('--x', x.toFixed(3));
        scene.style.setProperty('--y', y.toFixed(3));
      });
    };
    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = area.getBoundingClientRect();
      turn(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        ((event.clientY - box.top) / box.height) * 2 - 1,
      );
    };
    const leave = () => turn(0, 0);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
    };
  }, []);
  return ref;
}

// The title drawn as three slabs in space: web and mobile in front, the API behind both.
// It repeats names from the sections below, so it is hidden from screen readers.
export default function Layers({ items }) {
  const scene = useTilt();
  return (
    <div className="layers" aria-hidden="true">
      <div className="layers__space">
        <div className="layers__scene" ref={scene}>
          {items.map((layer) => (
            <div key={layer.id} className={`layer layer--${layer.id} slab ${TONES[layer.id]}`}>
              <p>{layer.title}</p>
              <ul className="inline-list">
                {layer.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="layer__drawing">{DRAWINGS[layer.id]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
