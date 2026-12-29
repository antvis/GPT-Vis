import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'histogram',
    data: [-80, -65, -47, -35, -27, -25, -9, -8, -7, -3, 0, 0],
    bin: { mode: 'fixedWidth', width: 10 },
    separateZero: true,
  },
  { theme: 'dark', narrow: true },
);
