
CREATE POLICY "public read product images" ON storage.objects FOR SELECT
  USING (bucket_id IN ('product-images', 'category-images'));

CREATE POLICY "admin write product images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('product-images', 'category-images') AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin update product images" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('product-images', 'category-images') AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin delete product images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('product-images', 'category-images') AND public.has_role(auth.uid(), 'admin'));
