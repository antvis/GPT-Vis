import { fixture } from '../fixture';

export const mindmapBranches = fixture('mindmap-branches', {
  type: 'mindmap',
  data: {
    name: 'Project Plan',
    children: [
      {
        name: 'Research Phase',
        children: [{ name: 'Market Research' }, { name: 'Technical Feasibility Analysis' }],
      },
      {
        name: 'Design Phase',
        children: [{ name: 'Product Feature Definition' }, { name: 'UI Design' }],
      },
      {
        name: 'Development Phase',
        children: [{ name: 'Write Code' }, { name: 'Unit Testing' }],
      },
      {
        name: 'Testing Phase',
        children: [{ name: 'Functional Testing' }, { name: 'Performance Testing' }],
      },
    ],
  },
  title: 'Project Plan',
  direction: 'LR',
});
