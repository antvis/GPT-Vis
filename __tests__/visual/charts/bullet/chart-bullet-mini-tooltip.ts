import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'bullet',
    mini: true,
    data: [{ category: 'January', measures: [820], targets: [740] }],
  },
  { viewport: { width: 291, height: 96 }, tooltipAt: { x: 160, y: 36 } },
);
