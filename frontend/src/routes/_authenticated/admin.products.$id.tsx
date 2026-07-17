import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productAPI, categoryAPI } from "@/services/api";
import { ProductForm } from "@/components/admin/ProductForm";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({
  component: EditProduct,
});

function EditProduct() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => await categoryAPI.getCategories(),
  });
  const { data: product, isLoading } = useQuery({
    queryKey: ["admin", "product", id],
    queryFn: async () => await productAPI.getProductById(id),
  });
  if (isLoading) return <div>Loading…</div>;
  if (!product) return <div>Not found.</div>;
  return (
    <div>
      <Link to={"/admin/products" as any} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" /> Back to products</Link>
      <h1 className="mt-2 text-2xl font-black">Edit product</h1>
      <ProductForm categories={categories} product={product as any} onSaved={() => nav({ to: "/admin/products" as any })} />
    </div>
  );
}
