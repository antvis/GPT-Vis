import { fixture } from '../../fixture';

export default fixture({
  type: 'column',
  group: true,
  label: { format: '+,.2f' },
  data: [
    [1220, 1265, -820],
    [-980, -1050, 760],
    [1430, 1490, -970],
    [-1100, -1175, 940],
    [970, 930, -850],
    [-810, -890, 1240],
  ].flatMap((row, i) =>
    row.map((value, j) => ({ category: `M${i + 1}`, group: ['A', 'B', 'C'][j], value })),
  ),
});
