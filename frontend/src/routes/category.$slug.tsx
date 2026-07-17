import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { productAPI, categoryAPI } from "@/services/api";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ProductCard, type ProductRow } from "@/components/site/ProductCard";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/category/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.replace(/-/g, " ")} — Shanvik Enterprises` },
      { name: "description", content: `Shop ${params.slug.replace(/-/g, " ")} at Shanvik Enterprises.` },
    ],
  }),
  component: CategoryPage,
  notFoundComponent: () => <NotFound />,
  errorComponent: ({ error }) => <div className="p-10 text-center">{error.message}</div>,
});

function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
        <Link to="/products" className="mt-4 inline-block text-brand-green underline">Browse all products</Link>
      </div>
      <Footer />
    </div>
  );
}

function CategoryPage() {
  const { slug } = Route.useParams();
  const { data: category, isLoading: cl } = useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      const cats = await categoryAPI.getCategories();
      return cats.find((c: any) => c.slug === slug) || null;
    },
  });
  const { data: products = [] } = useQuery({
    queryKey: ["products", "by-category", category?.id],
    queryFn: async () => {
      if (!category?.id) return [];
      return await productAPI.getProducts({ category_id: category.id });
    },
    enabled: !!category?.id,
  });

  if (!cl && !category) return <NotFound />;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link to="/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> All products
        </Link>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{category?.name ?? "Category"}</h1>
        <p className="mt-1 text-muted-foreground">{(products as ProductRow[]).length} product{products.length === 1 ? "" : "s"}</p>
        {products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No products in this category yet.</div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(products as ProductRow[]).map(p => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
