import { fixture } from '../fixture';

export const indentedTreeHierarchy = fixture('indented-tree-hierarchy', {
  type: 'indented-tree',
  data: {
    name: 'Modeling Methods',
    children: [
      {
        name: 'Classification',
        children: [{ name: 'Logistic regression' }, { name: 'Linear discriminant analysis' }],
      },
      {
        name: 'Consensus',
        children: [{ name: 'Models diversity' }, { name: 'Methods' }],
      },
      {
        name: 'Regression',
        children: [{ name: 'Multiple linear regression' }, { name: 'Partial least squares' }],
      },
    ],
  },
  title: 'Modeling Methods',
});
