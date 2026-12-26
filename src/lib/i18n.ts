export type LocaleCode =
  | "en"
  | "es"
  | "pl"
  | "fr"
  | "de"
  | "pt"
  | "it"
  | "zh"
  | "ja"
  | "ko"
  | "hi"
  | "ar";

export interface LocaleInfo {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
}

export const LOCALES: LocaleInfo[] = [
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr" },
  { code: "es", nativeName: "Español", englishName: "Spanish", dir: "ltr" },
  { code: "pl", nativeName: "Polski", englishName: "Polish", dir: "ltr" },
  { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr" },
  { code: "de", nativeName: "Deutsch", englishName: "German", dir: "ltr" },
  { code: "pt", nativeName: "Português", englishName: "Portuguese", dir: "ltr" },
  { code: "it", nativeName: "Italiano", englishName: "Italian", dir: "ltr" },
  { code: "zh", nativeName: "中文 (简体)", englishName: "Chinese", dir: "ltr" },
  { code: "ja", nativeName: "日本語", englishName: "Japanese", dir: "ltr" },
  { code: "ko", nativeName: "한국어", englishName: "Korean", dir: "ltr" },
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", dir: "ltr" },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", dir: "rtl" },
];

export const LOCALE_STORAGE_KEY = "lp_site_locale_v1";

export type TranslationKey =
  | "nav.clinics"
  | "nav.faq"
  | "nav.keepingThem"
  | "nav.styleGuide"
  | "nav.pawSwipe"
  | "nav.startKeepsake"
  | "nav.orders"
  | "nav.profile"
  | "nav.home"
  | "nav.startOrder"
  | "nav.signOut"
  | "hero.eyebrow"
  | "hero.title"
  | "hero.lede"
  | "hero.ctaPrimary"
  | "hero.ctaClinic"
  | "hero.badgeCase"
  | "hero.badgeSlate"
  | "kt.eyebrow"
  | "kt.title"
  | "kt.lede"
  | "kt.nowKicker"
  | "kt.nowTitle"
  | "kt.nowSub"
  | "kt.nowCta"
  | "kt.nowActive"
  | "kt.afterKicker"
  | "kt.afterTitle"
  | "kt.afterSub"
  | "kt.afterCta"
  | "kt.afterActive"
  | "cat.eyebrow"
  | "cat.title"
  | "cat.lede"
  | "cat.all"
  | "cat.fur"
  | "cat.paw"
  | "cat.home"
  | "cat.gift"
  | "cat.materials"
  | "cat.addons"
  | "cat.freeProof"
  | "footer.location"
  | "footer.getInTouch"
  | "footer.pages"
  | "footer.policies"
  | "order.anyLanguageNote"
  | "order.submit"
  | "lang.label"
  | "lang.moreHint";

type Dict = Record<TranslationKey, string>;

const EN: Dict = {
  "nav.clinics": "For Clinics",
  "nav.faq": "FAQ",
  "nav.keepingThem": "What You Can Keep",
  "nav.styleGuide": "Style Guide",
  "nav.pawSwipe": "Paw Swipe",
  "nav.startKeepsake": "Start your keepsake",
  "nav.orders": "My orders",
  "nav.profile": "Your Profile",
  "nav.home": "Home",
  "nav.startOrder": "Start an Order",
  "nav.signOut": "Sign out",
  "hero.eyebrow": "Hand-engraved in Schaumburg, Illinois",
  "hero.title": "Bring us the paw print your vet gave you.",
  "hero.lede":
    "A paw print, a lock of fur, a collar — and nowhere to put them. We build the one piece that holds all three. You approve a proof before anything is cut.",
  "hero.ctaPrimary": "Start your keepsake",
  "hero.ctaClinic": "I'm a veterinary clinic",
  "hero.badgeCase": "THE KEEPSAKE CASE",
  "hero.badgeSlate": "SLATE PLAQUE",
  "kt.eyebrow": "Free guide · Nothing to buy",
  "kt.title": "Keeping something of them",
  "kt.lede":
    "Two minutes, nothing to buy. What you can still keep — prints, fur, photographs — before the window closes. Tap where you are:",
  "kt.nowKicker": "Before the appointment",
  "kt.nowTitle": "NOW",
  "kt.nowSub": "They're still by your side — you still have time together.",
  "kt.nowCta": "Show what to do now",
  "kt.nowActive": "Showing Now checklist",
  "kt.afterKicker": "Today or afterwards",
  "kt.afterTitle": "AFTER",
  "kt.afterSub": "You're at the clinic today, just got home, or it already happened.",
  "kt.afterCta": "Show what you can still do",
  "kt.afterActive": "Showing After checklist",
  "cat.eyebrow": "Keepsakes & Lookbook",
  "cat.title": "One piece for everything you came home with",
  "cat.lede":
    "Everything is laser-engraved to order in Schaumburg, IL. On wood, slate, and leather the mark is burned into the material itself — never printed, painted, or stuck on — and you always approve a free scaled proof first.",
  "cat.all": "All {n} pieces",
  "cat.fur": "Boxes, fur & whiskers",
  "cat.paw": "Paw, nose & photo",
  "cat.home": "Home, garden & clinic",
  "cat.gift": "Small keepsakes & wearables",
  "cat.materials": "Materials",
  "cat.addons": "Optional add-ons",
  "cat.freeProof": "Free proof",
  "footer.location":
    "Laser engraving by hand in Schaumburg, Illinois. Shipping across the US, pickup in the northwest suburbs.",
  "footer.getInTouch": "Get in touch",
  "footer.pages": "Pages",
  "footer.policies": "Policies",
  "order.anyLanguageNote":
    "We engrave in any language or alphabet (Spanish, Polish, Chinese, Japanese, Korean, Arabic, Hebrew, Cyrillic, accents & more) — you verify every character on your free proof first.",
  "order.submit": "Send and get a free proof",
  "lang.label": "Language",
  "lang.moreHint": "All scripts supported for engraving · Browser translate enabled for 100+ languages",
};

const TRANSLATIONS: Record<LocaleCode, Partial<Dict>> = {
  en: EN,
  es: {
    "nav.clinics": "Para Clínicas",
    "nav.faq": "Preguntas",
    "nav.styleGuide": "Guía de Estilo",
    "nav.pawSwipe": "Efecto Huella",
    "nav.startKeepsake": "Crea tu recuerdo",
    "nav.orders": "Mis pedidos",
    "nav.profile": "Tu Perfil",
    "nav.home": "Inicio",
    "nav.startOrder": "Hacer un Pedido",
    "nav.signOut": "Cerrar sesión",
    "hero.eyebrow": "Grabado a mano en Schaumburg, Illinois",
    "hero.title": "Tráenos la huella que te dio tu veterinario.",
    "hero.lede":
      "Una huella en arcilla, un mechón de pelo, un collar — y ningún lugar donde ponerlos. Creamos la pieza que reúne los tres. Apruebas el diseño antes de que grabemos nada.",
    "hero.ctaPrimary": "Crea tu recuerdo",
    "hero.ctaClinic": "Soy una clínica veterinaria",
    "hero.badgeCase": "CAJA DE RECUERDOS",
    "hero.badgeSlate": "PLACA DE PIZARRA",
    "kt.eyebrow": "Guía gratuita · Sin compromiso",
    "kt.title": "Guardar algo suyo",
    "kt.lede":
      "Dos minutos, nada que comprar. Lo que aún puedes conservar — huellas, pelo, fotos — antes de que pase el momento. Elige dónde estás:",
    "kt.nowKicker": "Antes de la cita",
    "kt.nowTitle": "AHORA",
    "kt.nowSub": "Todavía están a tu lado — aún tienen tiempo juntos.",
    "kt.nowCta": "Ver qué hacer ahora",
    "kt.nowActive": "Mostrando lista Ahora",
    "kt.afterKicker": "Hoy o después",
    "kt.afterTitle": "DESPUÉS",
    "kt.afterSub": "Estás hoy en la clínica, acabas de llegar a casa o ya sucedió.",
    "kt.afterCta": "Ver qué aún puedes hacer",
    "kt.afterActive": "Mostrando lista Después",
    "cat.eyebrow": "Recuerdos y Catálogo",
    "cat.title": "Una sola pieza para todo lo que trajiste a casa",
    "cat.lede":
      "Todo se graba con láser bajo pedido en Schaumburg, IL. En madera, pizarra y cuero el grabado queda permanente en el material y siempre apruebas una prueba gratis primero.",
    "cat.all": "Las {n} piezas",
    "cat.fur": "Cajas, pelo y bigotes",
    "cat.paw": "Huella, nariz y foto",
    "cat.home": "Hogar, jardín y clínica",
    "cat.gift": "Pequeños recuerdos",
    "cat.materials": "Materiales:",
    "cat.addons": "Extras opcionales",
    "cat.freeProof": "Prueba gratis",
    "footer.location":
      "Grabado láser a mano en Schaumburg, Illinois. Envíos a todo EE. UU. y recogida local.",
    "footer.getInTouch": "Contacto",
    "footer.pages": "Páginas",
    "footer.policies": "Políticas",
    "order.anyLanguageNote":
      "Grabamos en cualquier idioma o alfabeto (español con acentos y ñ, polaco, chino, japonés, árabe, hebreo y más) — revisas cada letra en tu prueba gratis.",
    "order.submit": "Enviar y recibir prueba gratis",
    "lang.label": "Idioma",
    "lang.moreHint": "Grabado en todos los alfabetos · Compatible con traductor del navegador",
  },
  pl: {
    "nav.clinics": "Dla Klinik",
    "nav.faq": "FAQ",
    "nav.styleGuide": "Styl",
    "nav.pawSwipe": "Efekt Łapki",
    "nav.startKeepsake": "Stwórz pamiątkę",
    "nav.orders": "Moje zamówienia",
    "nav.profile": "Twój Profil",
    "nav.home": "Strona główna",
    "nav.startOrder": "Rozpocznij zamówienie",
    "nav.signOut": "Wyloguj się",
    "hero.eyebrow": "Ręcznie grawerowane w Schaumburg, Illinois",
    "hero.title": "Przynieś nam odcisk łapki od weterynarza.",
    "hero.lede":
      "Gliniany odcisk łapki, kosmyk sierści, obroża — i żadnego miejsca na nie. Tworzymy jedną rzecz, która pomieści wszystkie trzy. Nic nie grawerujemy, zanim nie zatwierdzisz projektu.",
    "hero.ctaPrimary": "Stwórz pamiątkę",
    "hero.ctaClinic": "Jestem kliniką weterynaryjną",
    "hero.badgeCase": "SKRZYNKA PAMIĄTKOWA",
    "hero.badgeSlate": "TABLICZKA Z ŁUPKA",
    "kt.eyebrow": "Darmowy poradnik · Bez zakupów",
    "kt.title": "Zachować cząstkę pupila",
    "kt.lede":
      "Dwie minuty, nic do kupienia. Co jeszcze możesz zachować — odciski łapki, sierść, zdjęcia — zanim będzie za późno. Wybierz, gdzie jesteś:",
    "kt.nowKicker": "Przed wizytą",
    "kt.nowTitle": "TERAZ",
    "kt.nowSub": "Wciąż są przy Tobie — macie jeszcze wspólny czas.",
    "kt.nowCta": "Zobacz co zrobić teraz",
    "kt.nowActive": "Wyświetlono listę Teraz",
    "kt.afterKicker": "Dzisiaj lub później",
    "kt.afterTitle": "PO",
    "kt.afterSub": "Jesteś dziś w klinice, właśnie wróciłeś lub już po wszystkim.",
    "kt.afterCta": "Zobacz co jeszcze możesz zrobić",
    "kt.afterActive": "Wyświetlono listę Po",
    "cat.eyebrow": "Pamiątki i Katalog",
    "cat.title": "Jedna pamiątka na wszystko, co przyniosłeś do domu",
    "cat.lede":
      "Każdy przedmiot grawerujemy laserowo na zamówienie w Schaumburg, IL. Zawsze najpierw zatwierdzasz darmowy projekt w skali.",
    "cat.all": "Wszystkie {n} wzory",
    "cat.fur": "Pudełka, sierść i wąsy",
    "cat.paw": "Łapka, nos i zdjęcie",
    "cat.home": "Dom, ogród i klinika",
    "cat.gift": "Drobne pamiątki",
    "cat.materials": "Materiały:",
    "cat.addons": "Opcjonalne dodatki",
    "cat.freeProof": "Darmowy projekt",
    "footer.location":
      "Ręczne grawerowanie laserowe w Schaumburg, Illinois. Wysyłka w całych USA i odbiór osobisty.",
    "footer.getInTouch": "Kontakt",
    "footer.pages": "Strony",
    "footer.policies": "Zasady",
    "order.anyLanguageNote":
      "Grawerujemy w każdym języku i alfabecie (polskie znaki ą ć ę ł ń ó ś ź ż, cyrylica, arabski, azjatyckie i inne) — każdy znak sprawdzasz na darmowym projekcie.",
    "order.submit": "Wyślij i odbierz darmowy projekt",
    "lang.label": "Język",
    "lang.moreHint": "Grawerowanie we wszystkich alfabetach · Obsługa tłumacza przeglądarki",
  },
  fr: {
    "nav.clinics": "Pour Cliniques",
    "nav.faq": "FAQ",
    "nav.styleGuide": "Style",
    "nav.pawSwipe": "Effet Patte",
    "nav.startKeepsake": "Créer un souvenir",
    "nav.orders": "Mes commandes",
    "nav.profile": "Votre Profil",
    "nav.home": "Accueil",
    "nav.startOrder": "Commander",
    "nav.signOut": "Déconnexion",
    "hero.eyebrow": "Gravé à la main à Schaumburg, Illinois",
    "hero.title": "Apportez-nous l'empreinte de votre vétérinaire.",
    "hero.lede":
      "Une empreinte en argile, une mèche de poils, un collier — et nulle part où les mettre. Nous créons la pièce qui réunit les trois. Vous validez un aperçu avant toute gravure.",
    "hero.ctaPrimary": "Créer votre souvenir",
    "hero.ctaClinic": "Je suis une clinique vétérinaire",
    "hero.badgeCase": "COFFRET SOUVENIR",
    "hero.badgeSlate": "PLAQUE EN ARDOISE",
    "kt.eyebrow": "Guide gratuit · Rien à acheter",
    "kt.title": "Garder quelque chose d'eux",
    "kt.nowTitle": "MAINTENANT",
    "kt.afterTitle": "APRÈS",
    "cat.eyebrow": "Souvenirs & Catalogue",
    "cat.title": "Une seule pièce pour tout ce que vous avez ramené",
    "cat.all": "Les {n} pièces",
    "cat.materials": "Matériaux :",
    "cat.addons": "Options supplémentaires",
    "cat.freeProof": "Aperçu gratuit",
    "footer.getInTouch": "Contact",
    "footer.pages": "Pages",
    "footer.policies": "Politiques",
    "order.submit": "Envoyer et recevoir un aperçu gratuit",
    "lang.label": "Langue",
  },
  de: {
    "nav.clinics": "Für Praxen",
    "nav.faq": "FAQ",
    "nav.styleGuide": "Stilguide",
    "nav.pawSwipe": "Pfoten-Effekt",
    "nav.startKeepsake": "Andenken starten",
    "nav.orders": "Meine Bestellungen",
    "nav.profile": "Dein Profil",
    "nav.home": "Startseite",
    "nav.startOrder": "Bestellen",
    "nav.signOut": "Abmelden",
    "hero.eyebrow": "Handgraviert in Schaumburg, Illinois",
    "hero.title": "Bring uns den Pfotenabdruck vom Tierarzt.",
    "hero.lede":
      "Ein Tonabdruck, eine Felllocke, ein Halsband — und kein Ort dafür. Wir fertigen das eine Stück, das alle drei zusammenhält. Sie geben den Entwurf frei, bevor wir gravieren.",
    "hero.ctaPrimary": "Andenken gestalten",
    "hero.ctaClinic": "Ich bin eine Tierarztpraxis",
    "hero.badgeCase": "ERINNERUNGSRAHMEN",
    "hero.badgeSlate": "SCHIEFERPLATTE",
    "kt.eyebrow": "Kostenloser Ratgeber · Kein Kauf nötig",
    "kt.title": "Etwas von ihnen bewahren",
    "kt.nowTitle": "JETZT",
    "kt.afterTitle": "DANACH",
    "cat.eyebrow": "Andenken & Katalog",
    "cat.title": "Ein Stück für alles, was du mit nach Hause brachtest",
    "cat.all": "Alle {n} Stücke",
    "cat.materials": "Materialien:",
    "cat.addons": "Optionale Extras",
    "cat.freeProof": "Gratis Entwurf",
    "footer.getInTouch": "Kontakt",
    "footer.pages": "Seiten",
    "footer.policies": "Richtlinien",
    "order.submit": "Senden & kostenlosen Entwurf erhalten",
    "lang.label": "Sprache",
  },
  pt: {
    "nav.clinics": "Para Clínicas",
    "nav.faq": "FAQ",
    "nav.styleGuide": "Estilo",
    "nav.pawSwipe": "Efeito Pata",
    "nav.startKeepsake": "Criar lembrança",
    "nav.orders": "Meus pedidos",
    "nav.profile": "Seu Perfil",
    "nav.home": "Início",
    "nav.startOrder": "Fazer pedido",
    "nav.signOut": "Sair",
    "hero.eyebrow": "Gravado à mão em Schaumburg, Illinois",
    "hero.title": "Traga a patinha que seu veterinário lhe deu.",
    "hero.lede":
      "Uma patinha em argila, uma mecha de pelo, uma coleira — e nenhum lugar para guardá-las. Criamos a peça que reúne as três. Você aprova a prova antes de gravarmos.",
    "hero.ctaPrimary": "Criar sua lembrança",
    "hero.ctaClinic": "Sou uma clínica veterinária",
    "kt.eyebrow": "Guia gratuito · Sem compras",
    "kt.title": "Guardar algo deles",
    "kt.nowTitle": "AGORA",
    "kt.afterTitle": "DEPOIS",
    "cat.eyebrow": "Lembranças & Catálogo",
    "cat.title": "Uma peça para tudo o que você trouxe para casa",
    "cat.all": "Todas as {n} peças",
    "cat.materials": "Materiais:",
    "cat.addons": "Adicionais opcionais",
    "cat.freeProof": "Prova grátis",
    "footer.getInTouch": "Contato",
    "footer.pages": "Páginas",
    "footer.policies": "Políticas",
    "order.submit": "Enviar e receber prova grátis",
    "lang.label": "Idioma",
  },
  it: {
    "nav.clinics": "Per Cliniche",
    "nav.faq": "FAQ",
    "nav.styleGuide": "Stile",
    "nav.pawSwipe": "Effetto Zampa",
    "nav.startKeepsake": "Crea un ricordo",
    "nav.orders": "I miei ordini",
    "nav.profile": "Il tuo Profilo",
    "nav.home": "Home",
    "nav.startOrder": "Inizia ordine",
    "nav.signOut": "Esci",
    "hero.eyebrow": "Inciso a mano a Schaumburg, Illinois",
    "hero.title": "Portaci l'impronta che ti ha dato il veterinario.",
    "hero.lede":
      "Un'impronta in argilla, una ciocca di pelo, un collare — e nessun posto dove metterli. Creiamo l'unico pezzo che li tiene tutti e tre. Approvi la bozza prima che incidiamo.",
    "hero.ctaPrimary": "Crea il tuo ricordo",
    "hero.ctaClinic": "Sono una clinica veterinaria",
    "kt.eyebrow": "Guida gratuita · Nulla da acquistare",
    "kt.title": "Conservare qualcosa di loro",
    "kt.nowTitle": "ORA",
    "kt.afterTitle": "DOPO",
    "cat.eyebrow": "Ricordi & Catalogo",
    "cat.title": "Un solo pezzo per tutto ciò che hai portato a casa",
    "cat.all": "Tutti i {n} pezzi",
    "cat.materials": "Materiali:",
    "cat.addons": "Extra opzionali",
    "cat.freeProof": "Bozza gratis",
    "footer.getInTouch": "Contatti",
    "footer.pages": "Pagine",
    "footer.policies": "Normative",
    "order.submit": "Invia e ricevi bozza gratuita",
    "lang.label": "Lingua",
  },
  zh: {
    "nav.clinics": "宠物诊所合作",
    "nav.faq": "常见问题",
    "nav.styleGuide": "设计规范",
    "nav.pawSwipe": "爪印转场",
    "nav.startKeepsake": "定制纪念品",
    "nav.orders": "我的订单",
    "nav.profile": "个人主页",
    "nav.home": "首页",
    "nav.startOrder": "开始定制",
    "nav.signOut": "退出登录",
    "hero.eyebrow": "伊利诺伊州绍姆堡手工激光雕刻",
    "hero.title": "把兽医给您的爪印交给我们珍藏。",
    "hero.lede":
      "一枚粘土爪印、一缕毛发、一条项圈——却无处安放。我们做一件作品，把三样都收进去。动工之前，先由您确认设计稿。",
    "hero.ctaPrimary": "开始定制纪念品",
    "hero.ctaClinic": "我是宠物诊所",
    "hero.badgeCase": "定制纪念盒",
    "hero.badgeSlate": "天然石板铭牌",
    "kt.eyebrow": "免费指南 · 无需购买",
    "kt.title": "留住关于它们的一点印记",
    "kt.nowKicker": "告别之前",
    "kt.nowTitle": "现在",
    "kt.afterKicker": "今天或之后",
    "kt.afterTitle": "之后",
    "cat.eyebrow": "纪念品目录",
    "cat.title": "一件作品，安放您带回家的一切",
    "cat.all": "全部 {n} 款",
    "cat.fur": "纪念盒与毛发",
    "cat.paw": "爪印、鼻纹与肖像",
    "cat.home": "家居、花园与诊所",
    "cat.gift": "随身小物",
    "cat.materials": "材质：",
    "cat.addons": "可选升级",
    "cat.freeProof": "免费看稿",
    "footer.location": "美国伊利诺伊州绍姆堡手工激光雕刻。全美邮寄，芝加哥西北郊支持自取。",
    "footer.getInTouch": "联系我们",
    "footer.pages": "页面导航",
    "footer.policies": "服务条款与政策",
    "order.anyLanguageNote":
      "支持全球任意语言与文字雕刻（中文、英文、日文、韩文、西班牙语、波兰语、阿拉伯语等）——动工前先核对免费设计稿。",
    "order.submit": "提交并获取免费设计稿",
    "lang.label": "语言",
  },
  ja: {
    "nav.clinics": "動物病院様へ",
    "nav.faq": "よくある質問",
    "nav.styleGuide": "スタイル",
    "nav.pawSwipe": "肉球トランジション",
    "nav.startKeepsake": "メモリアルを作る",
    "nav.orders": "ご注文",
    "nav.profile": "プロフィール",
    "nav.home": "ホーム",
    "nav.startOrder": "注文を始める",
    "nav.signOut": "ログアウト",
    "hero.eyebrow": "イリノイ州ショーンバーグで一点ずつレーザー刻印",
    "hero.title": "動物病院でもらった肉球スタンプを、形に。",
    "hero.lede":
      "粘土の肉球、ひと房の被毛、首輪 — 置き場所のないものたち。その三つをひとつに納めます。彫る前に、完成イメージをご確認いただきます。",
    "hero.ctaPrimary": "メモリアルを始める",
    "hero.ctaClinic": "動物病院の方はこちら",
    "hero.badgeCase": "メモリアルケース",
    "hero.badgeSlate": "天然スレートプレート",
    "kt.eyebrow": "無料ガイド · 購入不要",
    "kt.title": "あの子の一部を残すために",
    "kt.nowTitle": "いま",
    "kt.afterTitle": "あとから",
    "cat.eyebrow": "メモリアル一覧",
    "cat.title": "持ち帰った大切な思い出をひとつに",
    "cat.all": "全{n}種類",
    "cat.materials": "素材：",
    "cat.addons": "オプション追加",
    "cat.freeProof": "無料イメージ確認",
    "footer.getInTouch": "お問い合わせ",
    "footer.pages": "ページ",
    "footer.policies": "ポリシー",
    "order.submit": "送信して無料イメージを受け取る",
    "lang.label": "言語",
  },
  ko: {
    "nav.clinics": "동물병원 안내",
    "nav.faq": "자주 묻는 질문",
    "nav.styleGuide": "스타일 가이드",
    "nav.pawSwipe": "발바닥 전환",
    "nav.startKeepsake": "기념품 만들기",
    "nav.orders": "내 주문",
    "nav.profile": "내 프로필",
    "nav.home": "홈",
    "nav.startOrder": "주문 시작",
    "nav.signOut": "로그아웃",
    "hero.eyebrow": "일리노이주 샴버그 수작업 레이저 각인",
    "hero.title": "병원에서 받은 발도장을 소중히 담아드립니다.",
    "hero.lede":
      "점토 발도장, 털 한 줌, 목줄 — 둘 곳이 없던 것들. 그 세 가지를 하나에 담습니다. 새기기 전에 시안을 먼저 확인하세요.",
    "hero.ctaPrimary": "기념품 시작하기",
    "hero.ctaClinic": "동물병원 관계자입니다",
    "kt.eyebrow": "무료 가이드 · 구매 불필요",
    "kt.title": "아이의 흔적 남기기",
    "kt.nowTitle": "지금",
    "kt.afterTitle": "이후",
    "cat.eyebrow": "기념품 카탈로그",
    "cat.title": "집에 가져온 모든 흔적을 하나에",
    "cat.all": "전체 {n}종",
    "cat.materials": "소재:",
    "cat.addons": "선택 추가 옵션",
    "cat.freeProof": "무료 시안",
    "footer.getInTouch": "문의하기",
    "footer.pages": "페이지",
    "footer.policies": "약관 및 정책",
    "order.submit": "보내고 무료 시안 받기",
    "lang.label": "언어",
  },
  hi: {
    "nav.clinics": "क्लिनिक के लिए",
    "nav.faq": "सवाल-जवाब",
    "nav.styleGuide": "स्टाइल गाइड",
    "nav.pawSwipe": "पॉ स्वाइप",
    "nav.startKeepsake": "यादगार शुरू करें",
    "nav.orders": "मेरे ऑर्डर",
    "nav.profile": "आपकी प्रोफ़ाइल",
    "nav.home": "होम",
    "nav.startOrder": "ऑर्डर शुरू करें",
    "nav.signOut": "साइन आउट",
    "hero.eyebrow": "शॉम्बर्ग, इलिनोइस में हाथ से लेज़र उकेरा गया",
    "hero.title": "अपने पशु चिकित्सक से मिला पंजे का निशान हमें लाएं।",
    "hero.lede":
      "मिट्टी का पंजा, बालों की एक लट, एक कॉलर — और उन्हें रखने की कोई जगह नहीं। हम वह एक चीज़ बनाते हैं जो तीनों को सँभाल ले। कुछ भी उकेरने से पहले आप प्रूफ़ देखकर मंज़ूरी देते हैं।",
    "hero.ctaPrimary": "अपनी यादगार शुरू करें",
    "hero.ctaClinic": "मैं एक पशु क्लिनिक हूँ",
    "kt.eyebrow": "मुफ़्त गाइड · कुछ खरीदना ज़रूरी नहीं",
    "kt.title": "उनकी कुछ याद संजोना",
    "kt.nowTitle": "अभी",
    "kt.afterTitle": "बाद में",
    "cat.eyebrow": "यादगार और कैटलॉग",
    "cat.title": "जो कुछ आप घर लाए, उसके लिए एक स्थान",
    "cat.all": "सभी {n} डिज़ाइन",
    "cat.materials": "सामग्री:",
    "cat.addons": "वैकल्पिक ऐड-ऑन",
    "cat.freeProof": "मुफ़्त प्रूफ़",
    "footer.getInTouch": "संपर्क करें",
    "footer.pages": "पृष्ठ",
    "footer.policies": "नीतियाँ",
    "order.submit": "भेजें और मुफ़्त प्रूफ़ पाएं",
    "lang.label": "भाषा",
  },
  ar: {
    "nav.clinics": "للعيادات",
    "nav.faq": "الأسئلة الشائعة",
    "nav.styleGuide": "دليل التصميم",
    "nav.pawSwipe": "تأثير الكف",
    "nav.startKeepsake": "ابدأ تذكارك",
    "nav.orders": "طلباتي",
    "nav.profile": "ملفك الشخصي",
    "nav.home": "الرئيسية",
    "nav.startOrder": "ابدأ الطلب",
    "nav.signOut": "تسجيل الخروج",
    "hero.eyebrow": "نقش يدوي بالليزر في شومبورغ، إلينوي",
    "hero.title": "أحضر لنا بصمة الكف التي أعطاك إياها الطبيب البيطري.",
    "hero.lede":
      "بصمة من الطين، خصلة من الفراء، طوق — ولا مكان لها. نصنع القطعة الواحدة التي تجمعها جميعاً. أنت تعتمد المعاينة قبل أن ننقش أي شيء.",
    "hero.ctaPrimary": "ابدأ تذكارك",
    "hero.ctaClinic": "أنا عيادة بيطرية",
    "hero.badgeCase": "صندوق التذكار",
    "hero.badgeSlate": "لوح الأردواز الطبيعي",
    "kt.eyebrow": "دليل مجاني · لا حاجة للشراء",
    "kt.title": "الاحتفاظ بشيء من ذكراهم",
    "kt.lede":
      "دقيقتان، ولا شيء للشراء. ما لا يزال بإمكانك الاحتفاظ به — البصمات، الفراء، الصور — قبل فوات الأوان. اختر أين أنت الآن:",
    "kt.nowKicker": "قبل الموعد",
    "kt.nowTitle": "الآن",
    "kt.nowSub": "لا يزالون إلى جانبك — ما زال لديكما وقت معاً.",
    "kt.nowCta": "اعرض ما يمكنك فعله الآن",
    "kt.nowActive": "عرض قائمة الآن",
    "kt.afterKicker": "اليوم أو بعد ذلك",
    "kt.afterTitle": "بعد",
    "kt.afterSub": "أنت في العيادة اليوم، أو عدت للمنزل للتو، أو حدث ذلك بالفعل.",
    "kt.afterCta": "اعرض ما لا يزال ممكناً",
    "kt.afterActive": "عرض قائمة بعد",
    "cat.eyebrow": "التذكارات والكتالوج",
    "cat.title": "قطعة واحدة لكل ما عدت به إلى المنزل",
    "cat.lede":
      "كل قطعة منقوشة بالليزر حسب الطلب في شومبورغ، إلينوي. نرسل لك دائماً معاينة مجانية للموافقة عليها أولاً.",
    "cat.all": "جميع الـ {n} قطعة",
    "cat.fur": "الصناديق والفراء والشارب",
    "cat.paw": "الكف والأنف والصور",
    "cat.home": "المنزل والحديقة والعيادة",
    "cat.gift": "تذكارات صغيرة",
    "cat.materials": "المواد:",
    "cat.addons": "إضافات اختيارية",
    "cat.freeProof": "معاينة مجانية",
    "footer.location":
      "نقش يدوي بالليزر في شومبورغ، إلينوي. الشحن لجميع أنحاء الولايات المتحدة والاستلام المحلي.",
    "footer.getInTouch": "تواصل معنا",
    "footer.pages": "الصفحات",
    "footer.policies": "السياسات",
    "order.anyLanguageNote":
      "ننقش بأي لغة أو أبجدية في العالم (العربية، الإنجليزية، الإسبانية، البولندية، الصينية، اليابانية وغيرها) — وتراجع كل حرف في المعاينة المجانية أولاً.",
    "order.submit": "أرسل واحصل على معاينة مجانية",
    "lang.label": "اللغة",
    "lang.moreHint": "ندعم جميع اللغات والخطوط في النقش · ترجمة المتصفح مفعّلة لأكثر من 100 لغة",
  },
};

export function getLocaleInfo(code: LocaleCode): LocaleInfo {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

export function detectBrowserLocale(): LocaleCode {
  if (typeof navigator === "undefined") return "en";
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    if (!raw) continue;
    const base = raw.toLowerCase().split("-")[0] as LocaleCode;
    if (LOCALES.some((l) => l.code === base)) return base;
  }
  return "en";
}

export function translate(locale: LocaleCode, key: TranslationKey): string {
  return TRANSLATIONS[locale]?.[key] ?? EN[key];
}

