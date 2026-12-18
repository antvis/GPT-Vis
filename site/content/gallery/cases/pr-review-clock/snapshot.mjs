// Optional provenance check. The Gallery reads the committed snapshot, never the network.
import { execFileSync } from 'node:child_process';

const query = `{
  search(query: "repo:antvis/G2 is:pr created:2026-01-01..2026-06-30 sort:created-asc", type: ISSUE, first: 100) {
    issueCount
    nodes {
      ... on PullRequest {
        number createdAt mergedAt additions deletions
        reviews(first: 100) {
          totalCount
          nodes { submittedAt author { __typename } }
        }
      }
    }
  }
}`;

const result = JSON.parse(
  execFileSync('gh', ['api', 'graphql', '-f', 'query=' + query], {
    encoding: 'utf8',
  }),
);
const { nodes, issueCount } = result.data.search;
if (nodes.length !== issueCount || !nodes.length) throw new Error('Incomplete PR list');

const sample = nodes.map(({ number, createdAt, mergedAt, additions, deletions, reviews }) => {
  if (reviews.totalCount !== reviews.nodes.length) throw new Error('Incomplete reviews #' + number);
  const submitted = reviews.nodes
    .filter((r) => r.author?.__typename === 'User' && r.submittedAt)
    .map((r) => r.submittedAt)
    .sort();
  return { number, lines: additions + deletions, createdAt, mergedAt, submitted };
});
sample.sort((a, b) => a.number - b.number);
console.log(JSON.stringify(sample, null, 2));
