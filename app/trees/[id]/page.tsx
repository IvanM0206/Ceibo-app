import TreePageClient from "./TreePageClient";

interface TreePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function TreePage({ params }: TreePageProps) {
  const { id } = await params;
  console.log("TreePage: Received id from params:", id);
  if (!id) {
    return <div>Error: No se proporcionó un ID de árbol</div>;
  }
  return <TreePageClient id={id} />;
}
