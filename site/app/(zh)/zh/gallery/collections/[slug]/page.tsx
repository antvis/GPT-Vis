import Content, {
  collectionStaticParams,
  metadataFor,
} from '../../../../../gallery/CollectionPage';
export const generateStaticParams = collectionStaticParams;
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return metadataFor((await params).slug, 'zh');
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Content slug={(await params).slug} locale="zh" />;
}
