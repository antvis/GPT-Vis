import { fixture } from '../fixture';

export const organizationChartHierarchy = fixture('organization-chart-hierarchy', {
  type: 'organization-chart',
  data: {
    name: 'Alice Johnson',
    description: 'Chief Technology Officer',
    children: [
      {
        name: 'Bob Smith',
        description: 'Senior Software Engineer',
        children: [
          { name: 'Charlie Brown', description: 'Software Engineer' },
          { name: 'Diana White', description: 'Software Engineer' },
        ],
      },
      {
        name: 'Eve Black',
        description: 'IT Support Department Head',
        children: [
          { name: 'Frank Green', description: 'IT Support Specialist' },
          { name: 'Grace Blue', description: 'IT Support Specialist' },
        ],
      },
    ],
  },
});
