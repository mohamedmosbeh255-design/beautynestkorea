-- Read-only verification for the Arencia article Markdown restoration.
-- No writes. Expected after restoration:
--   chars = 14344, bytes = 14368, content_md5 = 73468abfae8043d9619b9d0538c52e6b
--   all structural/link checks = true
--   updated_at unchanged from its pre-restoration value
select id,
       slug,
       length(content) as chars,
       octet_length(content) as bytes,
       md5(content) as content_md5,
       position('## Product Overview' in content) > 0 as has_h2,
       position('### Morning' in content) > 0 as has_h3,
       position('| Feature | Details |' in content) > 0 as has_table_1,
       position('| Ingredient | Main role | Evidence assessment |' in content) > 0 as has_table_2,
       position('https://beautynestkorea.vercel.app/product/arencia-vitamin-c-booster-shot' in content) > 0 as has_internal_link,
       position('https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20' in content) > 0 as has_amazon_link,
       position('**Disclosure:**' in content) > 0 as has_bold_disclosure,
       updated_at
  from public.articles
 where id = '069645bd-41b7-478b-a942-917abdb4950f'
   and slug = 'arencia-vitamin-c-booster-shot-serum-review';
