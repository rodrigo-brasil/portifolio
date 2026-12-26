import photo192 from '../assets/img/rodrigo-192.webp';
import photo384 from '../assets/img/rodrigo-384.webp';
import ecommerce320 from '../assets/img/ecommerce-320.webp';
import ecommerce640 from '../assets/img/ecommerce-640.webp';
import expenses320 from '../assets/img/expenses-320.webp';
import expenses640 from '../assets/img/expenses-640.webp';
import minesweeper320 from '../assets/img/minesweeper-320.webp';
import minesweeper640 from '../assets/img/minesweeper-640.webp';

export const photo = {
  src: photo192,
  srcSet: `${photo192} 1x, ${photo384} 2x`,
  width: 192,
  height: 192,
};

const screenshot = (small, large) => ({
  src: small,
  srcSet: `${small} 320w, ${large} 640w`,
  sizes: '(min-width: 600px) 224px, calc(100vw - 40px)',
  width: 320,
  height: 192,
});

// Keyed by the project ids in src/content.
export const screenshots = {
  ecommerce: screenshot(ecommerce320, ecommerce640),
  expenses: screenshot(expenses320, expenses640),
  minesweeper: screenshot(minesweeper320, minesweeper640),
};
