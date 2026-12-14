import { chartExample } from '../../chart-example';
import { fixture } from '../../fixture';

export default fixture({
  ...chartExample('word-cloud'),
  style: { mark: { wordCloud: { fontFamily: 'Georgia, serif' } } },
});
