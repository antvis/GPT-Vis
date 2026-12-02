import Content, { pageMetadataFor } from '../../gallery/PageContent';

export const metadata = pageMetadataFor('en');
export default function Page() {
  return <Content locale="en" />;
}
