import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const cache = new Map<string, string>();

export function useProductImage(pathOrUrl: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(() => {
    if (!pathOrUrl) return null;
    if (pathOrUrl.startsWith("http")) return pathOrUrl;
    return cache.get(pathOrUrl) ?? null;
  });

  useEffect(() => {
    let cancelled = false;
    if (!pathOrUrl) {
      setUrl(null);
      return;
    }
    if (pathOrUrl.startsWith("http")) {
      setUrl(pathOrUrl);
      return;
    }
    const cached = cache.get(pathOrUrl);
    if (cached) {
      setUrl(cached);
      return;
    }
    supabase.storage
      .from("product-images")
      .createSignedUrl(pathOrUrl, 60 * 60 * 24)
      .then(({ data }) => {
        if (!cancelled && data?.signedUrl) {
          cache.set(pathOrUrl, data.signedUrl);
          setUrl(data.signedUrl);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pathOrUrl]);

  return url;
}