import photo320 from '../assets/img/photo-320.webp';
import photo640 from '../assets/img/photo-640.webp';
import ecommerce180 from '../assets/img/ecommerce-180.webp';
import ecommerce360 from '../assets/img/ecommerce-360.webp';
import expenses180 from '../assets/img/expenses-180.webp';
import expenses360 from '../assets/img/expenses-360.webp';
import minesweeper180 from '../assets/img/minesweeper-180.webp';
import minesweeper360 from '../assets/img/minesweeper-360.webp';

export const photo = {
  src: photo320,
  srcSet: `${photo320} 1x, ${photo640} 2x`,
  width: 320,
  height: 373,
};

const screenshot = (small, large) => ({
  src: small,
  srcSet: `${small} 1x, ${large} 2x`,
  width: 180,
  height: 108,
});

// Keyed by the project ids in src/content.
export const screenshots = {
  ecommerce: screenshot(ecommerce180, ecommerce360),
  expenses: screenshot(expenses180, expenses360),
  minesweeper: screenshot(minesweeper180, minesweeper360),
};
