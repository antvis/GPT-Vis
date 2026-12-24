import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'bullet',
    compact: true,
    measureName: '2025',
    targetName: '2024',
    data: [{ category: 'January', measures: [820], targets: [740] }],
  },
  { viewport: { width: 291, height: 64 }, tooltipAt: { x: 160, y: 32 } },
);
