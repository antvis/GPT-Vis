import { fixture } from '../fixture';

export const flowDiagramSequence = fixture('flow-diagram-sequence', {
  type: 'flow-diagram',
  title: 'Order Delivery Flow',
  data: {
    nodes: [
      { name: 'Customer Places Order' },
      { name: 'System Generates Order' },
      { name: 'Warehouse Picks Goods' },
    ],
    edges: [
      { source: 'Customer Places Order', target: 'System Generates Order' },
      { source: 'System Generates Order', target: 'Warehouse Picks Goods' },
    ],
  },
});
