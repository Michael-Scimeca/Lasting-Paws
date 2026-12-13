import re, io

SITE = "https://lastingpaws.example"   # reserved .example TLD — swap for the real domain

def head_block(page, title, desc, path):
    return f'''<link rel="canonical" href="{SITE}{path}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta name="theme-color" content="#44584a">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lasting Paws">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Lasting Paws — hand-engraved pet memorial keepsakes, Palatine, Illinois">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{SITE}/og-image.png">
'''

# ---------------------------------------------------------------- JSON-LD
LOCAL_BUSINESS = '''{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "SITE/#business",
  "name": "Lasting Paws",
  "description": "Hand-engraved pet memorial keepsakes \\u2014 cases that hold a clay paw print, a lock of fur and the collar together, plus plaques, ornaments and engraved tags.",
  "url": "SITE/",
  "image": "SITE/og-image.png",
  "email": "hello@lastingpaws.example",
  "telephone": "+1-000-000-0000",
  "priceRange": "$18\\u2013$88",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Palatine",
    "addressRegion": "IL",
    "postalCode": "60067",
    "addressCountry": "US"
  },
  "areaServed": [
    {"@type": "City", "name": "Palatine"},
    {"@type": "City", "name": "Arlington Heights"},
    {"@type": "City", "name": "Schaumburg"},
    {"@type": "City", "name": "Inverness"},
    {"@type": "City", "name": "Rolling Meadows"},
    {"@type": "City", "name": "Barrington"},
    {"@type": "AdministrativeArea", "name": "Chicago metropolitan area"},
    {"@type": "Country", "name": "United States"}
  ],
  "knowsAbout": ["pet memorial keepsakes", "laser engraving", "clay paw print frames", "pet loss"],
  "sameAs": []
}'''

PRODUCTS = '''{
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "Pet memorial keepsakes",
  "itemListElement": [
    {"@type":"ListItem","position":1,"item":{"@type":"Product","name":"The Keepsake Case","description":"A framed case holding the clay paw print, a lock of fur and the collar together, engraved with their name and dates.","brand":{"@type":"Brand","name":"Lasting Paws"},"material":"Maple, walnut or birch","offers":{"@type":"Offer","price":"68.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}},
    {"@type":"ListItem","position":2,"item":{"@type":"Product","name":"Paw print frame","description":"A deep frame cut to fit the clay impression from your veterinary clinic, with the pet's name engraved beneath it.","brand":{"@type":"Brand","name":"Lasting Paws"},"offers":{"@type":"Offer","price":"48.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}},
    {"@type":"ListItem","position":3,"item":{"@type":"Product","name":"Fur keepsake box","description":"A small lidded box with a window, holding a lock of fur, with photo and name engraved on the lid.","brand":{"@type":"Brand","name":"Lasting Paws"},"offers":{"@type":"Offer","price":"38.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}},
    {"@type":"ListItem","position":4,"item":{"@type":"Product","name":"Collar holder board","description":"An engraved board with a brass hook so a pet's collar hangs on the wall.","brand":{"@type":"Brand","name":"Lasting Paws"},"offers":{"@type":"Offer","price":"32.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}},
    {"@type":"ListItem","position":5,"item":{"@type":"Product","name":"Collar tag keychain","description":"Stainless steel memorial keychain engraved on both sides, matched to the pet's original tag shape.","brand":{"@type":"Brand","name":"Lasting Paws"},"offers":{"@type":"Offer","price":"22.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}},
    {"@type":"ListItem","position":6,"item":{"@type":"Product","name":"Memorial ornament","description":"An engraved wood round with the pet's name, dates and paw print.","brand":{"@type":"Brand","name":"Lasting Paws"},"offers":{"@type":"Offer","price":"18.00","priceCurrency":"USD","availability":"https://schema.org/InStock","url":"SITE/#order"}}}
  ]
}'''

def faq_jsonld(html):
    """Build FAQPage schema from the real <details> blocks so the two can never drift."""
    qs = re.findall(r'<summary>(.*?)</summary>\s*<p>(.*?)</p>', html, re.S)
    items = []
    for q, a in qs:
        clean = lambda t: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t)).strip()
        items.append({"q": clean(q), "a": clean(a)})
    import json
    return json.dumps({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {"@type": "Question", "name": i["q"],
             "acceptedAnswer": {"@type": "Answer", "text": i["a"]}} for i in items
        ]
    }, indent=2, ensure_ascii=False), len(items)

def inject(path, title, desc, url_path, extra_ld):
    s = open(path).read()
    anchor = '<style>'
    i = s.index(anchor)
    blocks = head_block(path, title, desc, url_path)
    for ld in extra_ld:
        blocks += '<script type="application/ld+json">\n' + ld.replace("SITE", SITE) + '\n</script>\n'
    s = s[:i] + blocks + s[i:]

    # skip link for keyboard users
    s = s.replace('<body>\n', '<body>\n<a class="skip" href="#main">Skip to content</a>\n', 1)
    s = s.replace('  *{box-sizing:border-box}',
        '''  *{box-sizing:border-box}
  .skip{position:absolute;left:-9999px;top:0;background:var(--sage-dk);color:#fff;padding:12px 18px;z-index:200;border-radius:0 0 4px 0}
  .skip:focus{left:0}
  :focus-visible{outline:2px solid var(--copper);outline-offset:2px}
  @media(prefers-reduced-motion:reduce){*{animation:none !important;transition:none !important;scroll-behavior:auto !important}}''', 1)
    open(path, 'w').write(s)
    return s

# ---- index.html
idx = open('index.html').read()
faq_ld, nfaq = faq_jsonld(idx)
inject('index.html',
       "Lasting Paws — hand-engraved pet memorial keepsakes",
       "Somewhere to keep the paw print, the fur and the collar. Hand-engraved memorial keepsakes made in Palatine, Illinois. Free proof before anything is cut.",
       "/", [LOCAL_BUSINESS, PRODUCTS, faq_ld])
print(f"index.html: SEO head + LocalBusiness + {6} products + FAQPage ({nfaq} questions)")

SERVICE_LD = '''{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Veterinary clinic keepsake program",
  "provider": {"@id": "SITE/#business"},
  "serviceType": "Pet memorial keepsakes for veterinary practices",
  "areaServed": {"@type": "AdministrativeArea", "name": "Chicago metropolitan area"},
  "description": "Free referral cards, wholesale clinic-edition keepsakes and remembrance-wall plates for veterinary practices. No referral fees, commissions or revenue share.",
  "url": "SITE/clinics.html"
}'''
BREADCRUMB = '''{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type":"ListItem","position":1,"name":"Home","item":"SITE/"},
    {"@type":"ListItem","position":2,"name":"For veterinary teams","item":"SITE/clinics.html"}
  ]
}'''
inject('clinics.html',
       "For veterinary teams — Lasting Paws",
       "You already give families the paw print. We make what it goes in. Free referral cards, wholesale clinic editions, and no referral fees to the practice — ever.",
       "/clinics.html", [SERVICE_LD, BREADCRUMB])
print("clinics.html: SEO head + Service + BreadcrumbList")
