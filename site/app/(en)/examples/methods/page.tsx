import Content, { pageMetadataFor } from '../../../examples/methods/PageContent';

export const metadata = pageMetadataFor('en');
export default function Page() {
  return <Content locale="en" />;
}
