## Roman Urdu Summary

**Kya kiya gaya:**

1. **app/page.tsx** main Home component mein Hero ke neeche Integrations section add kiya gaya hai. Ab Home page par pehle Hero aayega, phir Integrations section aayega full-width layout mein.

2. **app/globals.css** ke `:root` par `--zx-vh` ka default value `100svh` add kiya gaya hai. Ye standalone pages par kaam karega agar EmbedShell is variable ko set na kare (jaise ki /embed/* pages mein hoti hai).

3. **Integrations component** (`components/integrations/Integrations.tsx`) already existing hai jo "Point, Click & Connect" style mein hai, with GSAP reveal animations, tools band, aur 4 feature columns.

**Koi file touch nahi ki gayi:**
- `/embed/* routes`, `EmbedShell`, `lib/embed.ts` ko disturb nahi kiya
- Design aur animations badle nahi gaye
- Existing theme tokens preserved

**Link scroll target:** Integrations section ka link (`#contact`) point karta hai `#contact` id par - ye GHL page par contact section ka anchor hai (section-anchors.md ke mutabiq).

**Files badle:**
- `app/page.tsx` — +8 lines, -1 line
- `app/globals.css` — +5 lines