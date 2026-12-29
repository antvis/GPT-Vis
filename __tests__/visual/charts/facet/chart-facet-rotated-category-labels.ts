import { fixture } from '../../fixture';

export default fixture(
  {
    type: 'facet',
    by: 'region',
    chart: { type: 'column', axisXTitle: 'Department', label: false },
    data: ['East', 'West'].flatMap((region, index) =>
      Array.from({ length: 8 }, (_, i) => ({
        region,
        category: `Team ${i + 1} - Customer support`,
        value: index ? 8 - i : i + 1,
      })),
    ),
  },
  { viewport: { width: 640, height: 340 } },
);
