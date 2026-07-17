import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { categoryAPI } from "@/services/api";
import { ProductForm } from "@/components/admin/ProductForm";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/products/new")({
  component: NewProduct,
});

function NewProduct() {
  const nav = useNavigate();
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => await categoryAPI.getCategories(),
  });
  return (
    <div>
      <Link to={"/admin/products" as any} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ChevronLeft className="h-4 w-4" /> Back to products</Link>
      <h1 className="mt-2 text-2xl font-black">Add product</h1>
      <ProductForm categories={categories} onSaved={() => nav({ to: "/admin/products" as any })} />
    </div>
  );
}
