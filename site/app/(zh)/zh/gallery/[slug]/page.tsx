import Content, { metadataFor, staticParams } from '../../../../gallery/WorkPage';

export const generateStaticParams = staticParams;
export const dynamicParams = false;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return metadataFor((await params).slug);
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Content slug={(await params).slug} locale="zh" />;
}
