-- Restoration: restore exact original Markdown for the Arencia article body.
-- Target: public.articles.content for one row only:
--   id   = 069645bd-41b7-478b-a942-917abdb4950f
--   slug = arencia-vitamin-c-booster-shot-serum-review
-- Article URL is unchanged: https://beautynestkorea.vercel.app/articles/arencia-vitamin-c-booster-shot-serum-review
--
-- Safety guards:
--   1. Row must currently contain the exact original plain-text content
--      (length 13910, LF-normalized MD5 04fca72e202c01a40a18d13abeda5708).
--   2. The embedded Markdown block must match length 14344 and MD5
--      73468abfae8043d9619b9d0538c52e6b.
--   3. Only public.articles.content is changed; updated_at is preserved by
--      briefly disabling set_articles_updated_at inside this transaction.
--
-- DO NOT RUN until reviewed and approved. No other row or column is touched.

begin;

do $$
declare
  v_id         uuid := '069645bd-41b7-478b-a942-917abdb4950f';
  v_slug       text := 'arencia-vitamin-c-booster-shot-serum-review';
  v_old        text;
  v_updated_at timestamptz;
  v_new        text := rtrim($md$**Disclosure:** This article contains affiliate links. As an Amazon Associate, BeautyNestKorea earns from qualifying purchases at no additional cost to you.

Dark spots, uneven-looking skin tone, and dullness are common reasons people add a vitamin C serum to their routine. Arencia Vitamin C Booster Shot Serum combines several forms of vitamin C with glutathione, niacinamide, panthenol, allantoin, adenosine, and vitamin E.

The most important detail is the meaning of the advertised 5%. The ingredient list identifies **3-O-ethyl ascorbic acid at 50,000 ppm, which equals 5%**. It also lists pure ascorbic acid at **10 ppm, or 0.001%**, plus ascorbyl glucoside and sodium ascorbyl phosphate without disclosed percentages. This is therefore primarily a **5% vitamin C derivative serum**, not a 5% pure L-ascorbic acid serum.

That distinction does not automatically make the product weak. It does mean its likely tolerability, stability, and evidence base should be judged differently from a conventional pure ascorbic acid formula.

## Product Overview

| Feature | Details |
|---|---|
| Brand | Arencia |
| Product | Vitamin C Booster Shot Serum |
| Size | 30 ml / 1.01 fl. oz. |
| Main vitamin C ingredient | 3-O-ethyl ascorbic acid, 50,000 ppm (5%) |
| Other vitamin C forms | Ascorbic acid (10 ppm), ascorbyl glucoside, sodium ascorbyl phosphate |
| Supporting ingredients | Niacinamide, glutathione, panthenol, allantoin, adenosine, tocopherol (vitamin E) |
| Main goals | Brighter-looking skin, uneven tone, dullness, antioxidant support |
| Format | Squeeze tube |
| Category | Facial serum |

Ingredient lists can change. Always check the packaging supplied with your product before use.

## The Formula at a Glance

The published ingredient list begins with water, glycerin, methylpropanediol, and 3-O-ethyl ascorbic acid. Niacinamide appears after the solvent and emollient system. Allantoin, ascorbic acid, glutathione, panthenol, pyridoxine, tocopherol, ascorbyl glucoside, and sodium ascorbyl phosphate appear near the end.

Position in an ingredient list gives only a rough indication of relative amount, especially below 1%. It does not reveal the exact percentage of niacinamide, glutathione, panthenol, allantoin, or vitamin E.

## 1. 3-O-Ethyl Ascorbic Acid: The Main Vitamin C Ingredient

3-O-ethyl ascorbic acid is a stabilized vitamin C derivative used in brightening and antioxidant skincare. It is generally selected when a brand wants a vitamin C ingredient that is easier to formulate than pure ascorbic acid and may be better tolerated by some users.

Clinical evidence for topical vitamin C is relevant, but it cannot simply be transferred to this derivative or this finished serum. A 2023 systematic review by Correia and Magina examined seven publications involving 139 volunteers with melasma or photoaging. Treated skin appeared smoother and less wrinkled in studies assessing skin topography, and objective pigmentation measurements showed significant lightening. Hydration, however, improved equally at vitamin C and placebo-treated sites. The authors concluded that long-term use may be needed and that further studies should establish ideal concentrations.

**What this means for Arencia:** The 5% figure is meaningful because it identifies a substantial amount of the main derivative. It is not proof that this serum performs like the pure ascorbic acid formulas used in clinical studies.

## 2. Pure Ascorbic Acid and the Other Vitamin C Forms

The ingredient list includes pure ascorbic acid at 10 ppm. That equals 0.001%, far below the 5% main derivative. Ascorbyl glucoside and sodium ascorbyl phosphate are also present, but their percentages are not disclosed.

Marketing language such as “pure vitamin C” should therefore be read carefully. Pure ascorbic acid is present, but it is not the ingredient responsible for the headline 5% concentration.

## 3. Glutathione: Promising, but Concentration Matters

Glutathione is an antioxidant that has attracted interest for pigmentation care. A systematic review published in the *International Journal of Dermatology* reported that topical glutathione 0.5% was significantly more effective than 0.1% and placebo in the evidence reviewed. The authors described topical and oral glutathione effects as moderate and not sustained after stopping, and noted that studies had mixed risk of bias.

A separate 2025 systematic review of topical glutathione found only five eligible clinical trials and concluded that more randomized controlled trials are needed, particularly for hyperpigmentation, transepidermal water loss, elasticity, and ultraviolet damage.

Arencia does not disclose its glutathione percentage in the ingredient information reviewed for this article. Its presence is a supporting feature, not proof that the serum reproduces the results of a tested 0.5% or 2% glutathione formulation.

## 4. Niacinamide: A Useful Partner for Uneven Tone

Niacinamide, or vitamin B3, is widely used for uneven-looking tone, texture, and barrier support. Research by Hakozaki and colleagues found that niacinamide reduced cutaneous pigmentation in tested formulations and proposed inhibition of melanosome transfer as an important mechanism.

Niacinamide complements vitamin C because it approaches visible pigmentation through a different pathway. Arencia does not disclose the niacinamide percentage, so the strength of that contribution cannot be assessed precisely.

## 5. Panthenol and Allantoin: Comfort and Hydration Support

Panthenol, also called provitamin B5, is used to support hydration and skin comfort. In a 2018 in vivo study, semisolid formulations containing 7–11% panthenol increased hydration and reduced transepidermal water loss over 48 hours in 40 women.

Those concentrations and test formulations are not the same as Arencia's serum, whose panthenol percentage is undisclosed. The study supports panthenol's cosmetic role, not a specific result from this product.

Allantoin is a skin-conditioning ingredient commonly included in formulas intended to feel soothing and comfortable. Direct clinical evidence for allantoin in finished facial serums is more limited than the evidence for vitamin C, niacinamide, or panthenol. Wound-healing research should not be presented as proof that a cosmetic serum repairs damaged skin or treats a medical condition.

## 6. Vitamin E and Adenosine

Tocopherol, a form of vitamin E, provides antioxidant and skin-conditioning support. Vitamin C and vitamin E are frequently combined because their antioxidant roles are complementary.

Adenosine is included as a skin-conditioning ingredient and is commonly used in formulas aimed at smoother, firmer-looking skin. Its percentage is not disclosed.

## What the Complete Combination Offers

| Ingredient | Main role | Evidence assessment |
|---|---|---|
| 3-O-ethyl ascorbic acid 5% | Brightening and antioxidant care | Main disclosed active; direct evidence is less extensive than for pure ascorbic acid |
| Ascorbic acid 10 ppm | Additional vitamin C form | Present at a very low disclosed level |
| Glutathione | Antioxidant and pigmentation support | Promising topical evidence, but percentage undisclosed |
| Niacinamide | Uneven tone, texture, barrier support | Relevant clinical evidence; percentage undisclosed |
| Panthenol | Hydration and comfort | Supported in tested formulations; percentage undisclosed |
| Allantoin | Skin conditioning and comfort | Common cosmetic use, limited direct facial-serum evidence |
| Vitamin E | Antioxidant support | Established cosmetic antioxidant role |
| Adenosine | Skin conditioning | Common anti-aging cosmetic ingredient; percentage undisclosed |

The formula is broader than a single-ingredient vitamin C serum. Its strongest feature is the clearly disclosed 5% main derivative. Its main weakness is that most supporting ingredients have no disclosed percentages, and no product-specific clinical trial was identified for this review.

## Brand Claims and Patch Testing

Arencia's product presentation emphasizes brightening, hydration, soothing, and barrier support. A manufacturer-reported human patch-test result should be interpreted as a test under specific conditions, not as a guarantee that every user will experience zero irritation.

Individual tolerance varies, particularly when a new active is combined with retinoids, exfoliating acids, benzoyl peroxide, or other potentially irritating products.

## Who Might Consider It?

This serum may suit someone who wants:

- A vitamin C derivative rather than a strong pure ascorbic acid serum.
- Support for dullness and uneven-looking tone.
- Niacinamide and antioxidant ingredients in the same step.
- Hydration and skin-comfort ingredients alongside brightening care.
- A tube format that limits repeated opening of a dropper bottle.

It may be less suitable for someone specifically seeking a clinically familiar 10–20% pure L-ascorbic acid formula. Persistent melasma or other pigmentation disorders should be assessed by a dermatologist rather than treated with a cosmetic serum alone.

## How to Use It

Follow the directions on your packaging. If you are new to the product, introduce it gradually and patch test first.

### Morning

1. Cleanse gently.
2. Apply the serum as directed.
3. Follow with moisturizer if needed.
4. Finish with broad-spectrum SPF 30 or higher.

### Evening

1. Cleanse gently.
2. Apply the serum if the packaging directions allow evening use.
3. Follow with moisturizer.

Introduce one new active at a time. Reduce frequency or stop use if persistent burning, itching, swelling, or irritation develops. Avoid applying it to broken or visibly irritated skin and keep it away from the eyes.

If you use a retinoid or exfoliating acid, separating products by time of day or alternating nights can make irritation easier to identify and manage.

## Limitations

### The headline percentage needs context

The 5% is 3-O-ethyl ascorbic acid. Pure ascorbic acid is listed at 10 ppm.

### Supporting percentages are undisclosed

The exact amounts of glutathione, niacinamide, panthenol, allantoin, adenosine, vitamin E, ascorbyl glucoside, and sodium ascorbyl phosphate are not confirmed.

### Ingredient evidence is not product evidence

The studies cited here tested individual ingredients or other formulations. They do not establish the clinical performance of Arencia Vitamin C Booster Shot Serum.

### Pigmentation has many causes

Sun exposure, hormones, inflammation, medication, and genetics can all contribute. Daily sunscreen remains essential, and persistent or changing pigmentation deserves medical assessment.

## Final Verdict

Arencia Vitamin C Booster Shot Serum is best understood as a **5% 3-O-ethyl ascorbic acid brightening serum with niacinamide, glutathione, and skin-comfort support**. That is a coherent formula for dullness and uneven-looking tone, especially for someone who prefers a derivative-based vitamin C product.

It should not be marketed or judged as a 5% pure vitamin C serum. The disclosed main active is a strength; the undisclosed supporting percentages and absence of product-specific clinical testing are the main limitations.

**Our assessment:** Worth considering for brighter-looking skin and antioxidant support, provided expectations are based on the actual formula rather than the headline alone.

[View Arencia Vitamin C Booster Shot Serum on BeautyNestKorea](https://beautynestkorea.vercel.app/product/arencia-vitamin-c-booster-shot)

[Check Arencia Vitamin C Booster Shot Serum on Amazon](https://www.amazon.com/dp/B0FX418XT8?tag=beautynest202-20)

## Frequently Asked Questions

### Does it contain 5% pure vitamin C?

No. The disclosed 5% ingredient is 3-O-ethyl ascorbic acid. Pure ascorbic acid is listed at 10 ppm, or 0.001%.

### Is 3-O-ethyl ascorbic acid the same as L-ascorbic acid?

No. It is a stabilized vitamin C derivative. It may offer formulation and tolerability advantages, but clinical results for pure ascorbic acid cannot automatically be applied to it.

### Can it help dark spots?

It contains ingredients used for uneven-looking tone, including 3-O-ethyl ascorbic acid, niacinamide, and glutathione. Visible improvement, if it occurs, generally requires consistent use and daily sunscreen. Product-specific clinical effectiveness has not been established.

### Is it suitable for sensitive skin?

It may be easier for some people to tolerate than a strong pure ascorbic acid serum, but no product is irritation-free for everyone. Patch test and introduce it gradually.

### Can I use it with retinol?

Many routines separate vitamin C and retinoids by time of day. If you combine actives, introduce them one at a time and reduce frequency if irritation develops.

### Do I still need sunscreen?

Yes. Broad-spectrum SPF 30 or higher every morning helps protect against further visible pigmentation.

---

**Disclosure:** This article contains affiliate links. As an Amazon Associate, BeautyNestKorea earns from qualifying purchases at no additional cost to you.

## Scientific References

1. Correia G, Magina S. Efficacy of topical vitamin C in melasma and photoaging: A systematic review. *Journal of Cosmetic Dermatology*. 2023;22(7):1938–1945. https://doi.org/10.1111/jocd.15748

2. Sarkar R, Yadav V, Yadav T, Janaani P, Mandal I. Glutathione as a skin-lightening agent and in melasma: A systematic review. *International Journal of Dermatology*. 2025;64(6):992–1004. https://doi.org/10.1111/ijd.17535

3. Khanna R, Rambhia P, Chapas A. Systematic Review of the Efficacy and Safety of Topical Glutathione in Dermatology. *Journal of Clinical and Aesthetic Dermatology*. 2025;18(9):51–54. https://pubmed.ncbi.nlm.nih.gov/41416233/

4. Pavlačková J, Egner P, Sedláček T, et al. In vivo efficacy and properties of semisolid formulations containing panthenol. *Journal of Cosmetic Dermatology*. 2018;18(2):346–354. https://doi.org/10.1111/jocd.12527

5. Hakozaki T, Minwalla L, Zhuang J, et al. The effect of niacinamide on reducing cutaneous pigmentation and suppression of melanosome transfer. *British Journal of Dermatology*. 2002;147(1):20–31. https://doi.org/10.1046/j.1365-2133.2002.04834.x

6. Telang PS. Vitamin C in dermatology. *Indian Dermatology Online Journal*. 2013;4(2):143–146. https://doi.org/10.4103/2229-5178.110593$md$, E'\r\n');
  v_rows       integer;
begin
  select content, updated_at
    into v_old, v_updated_at
    from public.articles
   where id = v_id and slug = v_slug
   for update;

  if not found then
    raise exception 'Refusing: Arencia article row not found';
  end if;

  if length(v_old) <> 13910
     or md5(replace(v_old, E'\r\n', E'\n')) <> '04fca72e202c01a40a18d13abeda5708' then
    raise exception 'Refusing: stored content does not match the expected original plain-text row';
  end if;

  if length(v_new) <> 14344
     or md5(v_new) <> '73468abfae8043d9619b9d0538c52e6b' then
    raise exception 'Refusing: restoration Markdown block failed integrity check (len=%, md5=%)', length(v_new), md5(v_new);
  end if;

  execute 'alter table public.articles disable trigger set_articles_updated_at';

  update public.articles
     set content = v_new
   where id = v_id and slug = v_slug;

  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'Refusing: expected 1 row updated, got %', v_rows;
  end if;

  execute 'alter table public.articles enable trigger set_articles_updated_at';

  if (select length(content) from public.articles where id = v_id and slug = v_slug) <> 14344
     or (select md5(content) from public.articles where id = v_id and slug = v_slug) <> '73468abfae8043d9619b9d0538c52e6b'
     or (select updated_at from public.articles where id = v_id and slug = v_slug) is distinct from v_updated_at then
    raise exception 'Post-check failed: content or updated_at mismatch after restoration';
  end if;
end $$;

commit;
