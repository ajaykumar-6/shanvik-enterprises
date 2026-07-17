import { useEffect, useState } from "react";
import { resolveImageUrl } from "@/lib/storage";
import { ImageIcon } from "lucide-react";

export function SmartImage({ src, alt, className, fallback }: { src?: string | null; alt: string; className?: string; fallback?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    resolveImageUrl(src).then((u) => {
      if (!cancelled) setUrl(u);
    });
    return () => { cancelled = true; };
  }, [src]);
  if (!url && !fallback) {
    return (
      <div className={`grid place-items-center bg-muted text-muted-foreground ${className ?? ""}`}>
        <ImageIcon className="h-8 w-8" />
      </div>
    );
  }
  return <img src={url || fallback!} alt={alt} className={className} loading="lazy" />;
}
