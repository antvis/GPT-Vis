import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture('word-cloud-compact-words', {
  ...chartExample('word-cloud'),
  style: { mark: { wordCloud: { fontSize: [12, 28], padding: 4 } } },
});
