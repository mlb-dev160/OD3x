import type {
  FaqItem,
  Founder,
  Game,
  SitePage,
  SiteSection,
  SiteSettings,
  SocialLink,
} from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: "OD3x Studio",
  tagline: "ألعاب قصصية فردية بروح عربية وتصميم ثلاثي الأبعاد",
  bg_color: "#090c18",
  accent_color: "#55e0ff",
  logo_url: "/images/logo-full-sm.webp",
  mark_url: "/images/mark.webp",
  banner_url: "/images/banner.webp",
  cover_url: "/images/cover.webp",
  preloader_text: "جاري تجهيز العالم",
  // ترك النبذة فارغة عمداً ليُعبئها المستخدم من لوحة الأدمن
  about_bio: "",
  about_vision: "",
  contact_title: "هل لديك فكرة لعبة أو تعاون؟",
  contact_subtitle:
    "تواصل معنا عبر ديسكورد أو تابع آخر التطورات عبر حسابات الاستديو الرسمية.",
  contact_cta_label: "انضم إلى ديسكورد",
  contact_cta_url: "https://discord.com/invite/dVjujKcaEt",
  footer_text: "© 2027 OD3x Studio — جميع الحقوق محفوظة.",
};

export const DEFAULT_PAGES: SitePage[] = [
  {
    id: "page-home",
    slug: "home",
    title: "الرئيسية",
    href: "/",
    description: "الصفحة الرئيسية لاستديو OD3x Studio",
    is_visible: true,
    status: "published",
    sort_order: 1,
  },
  {
    id: "page-games",
    slug: "games",
    title: "أعمالنا",
    href: "/games",
    description: "معرض ألعاب ومشاريع الاستديو",
    is_visible: true,
    status: "published",
    sort_order: 2,
  },
  {
    id: "page-social",
    slug: "social",
    title: "Social",
    href: "/social",
    description: "الحسابات الرسمية لاستديو OD3x Studio",
    is_visible: true,
    status: "published",
    sort_order: 3,
  },
  {
    id: "page-team",
    slug: "team",
    title: "الفريق",
    href: "/team",
    description: "المؤسسون والمطورون في فريق OD3x Studio",
    is_visible: true,
    status: "published",
    sort_order: 4,
  },
  {
    id: "page-about",
    slug: "about",
    title: "من نحن",
    href: "/about",
    description: "التعريف بالاستديو والمؤسسين والحسابات الرسمية",
    is_visible: true,
    status: "published",
    sort_order: 5,
  },
];

export const DEFAULT_SECTIONS: SiteSection[] = [
  {
    id: "sec-hero",
    page_slug: "home",
    section_key: "hero",
    eyebrow: "استديو تصميم ألعاب مستقل",
    title: "نصنع عوالم تُروى… لا تُنسى",
    subtitle:
      "OD3x Studio استديو مستقل يصمّم تجارب لعب قصصية فردية بلمسة سينمائية وإخراج بصري ثلاثي الأبعاد.",
    body: "",
    cta_primary_label: "استعرض أعمالنا",
    cta_primary_href: "/games",
    cta_secondary_label: "انضم لمجتمعنا",
    cta_secondary_href: "https://discord.com/invite/dVjujKcaEt",
    meta: { badge_status: "قيد البناء" },
    is_visible: true,
    status: "published",
    sort_order: 1,
  },
  {
    id: "sec-process",
    page_slug: "home",
    section_key: "process",
    eyebrow: "منهجية العمل",
    title: "كيف تتحول الفكرة إلى لعبة",
    subtitle: "ثلاث مراحل واضحة تبني العالم من أول سطر قصة حتى لحظة التجربة.",
    body: "",
    cta_primary_label: "",
    cta_primary_href: "",
    cta_secondary_label: "",
    cta_secondary_href: "",
    meta: {
      steps: [
        {
          number: "01",
          title: "الفكرة وبناء العالم",
          description:
            "نرسم ملامح القصة والشخصيات والهوية البصرية قبل كتابة أي سطر برمجي.",
        },
        {
          number: "02",
          title: "النموذج الأولي والتجربة",
          description:
            "نختبر ميكانيكيات اللعب والإيقاع والأداء لضمان إحساس تحكم سلس وممتع.",
        },
        {
          number: "03",
          title: "الصقل والإطلاق",
          description:
            "نهتم بالتفاصيل الصوتية والبصرية والإضاءة حتى تظهر اللعبة بأفضل صورة.",
        },
      ],
    },
    is_visible: true,
    status: "published",
    sort_order: 2,
  },
  {
    id: "sec-services",
    page_slug: "home",
    section_key: "services",
    eyebrow: "تخصصنا",
    title: "ما نركّز عليه في OD3x Studio",
    subtitle: "كل مشروع يمر بعناية فنية وتقنية تضع اللاعب في قلب التجربة.",
    body: "",
    cta_primary_label: "",
    cta_primary_href: "",
    cta_secondary_label: "",
    cta_secondary_href: "",
    meta: {
      items: [
        {
          icon: "gamepad",
          title: "تصميم ألعاب فردية",
          description:
            "ميكانيكيات لعب مركّزة وتجارب مصممة لتمنح اللاعب ارتباطاً حقيقياً بالعالم.",
        },
        {
          icon: "book",
          title: "السرد وبناء القصص",
          description:
            "حبكات متماسكة وحوارات عميقة تحمل هوية مميزة وشخصيات لا تُنسى.",
        },
        {
          icon: "box",
          title: "إخراج بصري ثلاثي الأبعاد",
          description:
            "بيئات غنية وإضاءة درامية تخدم أجواء القصة وتحافظ على سلاسة الأداء.",
        },
        {
          icon: "sparkles",
          title: "واجهات وتجربة مستخدم",
          description:
            "واجهات ألعاب نظيفة مستوحاة من أسلوب HUD العصري بدون تشتيت.",
        },
      ],
    },
    is_visible: true,
    status: "published",
    sort_order: 3,
  },
  {
    id: "sec-latest-games",
    page_slug: "home",
    section_key: "latest_games",
    eyebrow: "أعمالنا",
    title: "أحدث مشاريع الاستديو",
    subtitle: "كل لعبة جديدة تُضاف وتُحدَّث مباشرة من لوحة التحكم.",
    body: "",
    cta_primary_label: "عرض جميع الأعمال",
    cta_primary_href: "/games",
    cta_secondary_label: "",
    cta_secondary_href: "",
    meta: {},
    is_visible: true,
    status: "published",
    sort_order: 4,
  },
  {
    id: "sec-faq",
    page_slug: "home",
    section_key: "faq",
    eyebrow: "الأسئلة الشائعة",
    title: "إجابات سريعة قبل أن تتواصل معنا",
    subtitle: "يمكنك تعديل هذه الأسئلة أو إخفاء القسم بالكامل من لوحة الأدمن.",
    body: "",
    cta_primary_label: "",
    cta_primary_href: "",
    cta_secondary_label: "",
    cta_secondary_href: "",
    meta: {},
    is_visible: true,
    status: "published",
    sort_order: 5,
  },
  {
    id: "sec-cta",
    page_slug: "home",
    section_key: "cta",
    eyebrow: "تواصل معنا",
    title: "هل لديك فكرة لعبة أو تعاون؟",
    subtitle:
      "تواصل معنا عبر ديسكورد أو تابع آخر التطورات عبر حسابات الاستديو الرسمية.",
    body: "",
    cta_primary_label: "انضم إلى ديسكورد",
    cta_primary_href: "https://discord.com/invite/dVjujKcaEt",
    cta_secondary_label: "تعرّف علينا",
    cta_secondary_href: "/about",
    meta: {},
    is_visible: true,
    status: "published",
    sort_order: 6,
  },
];

// لا نخترع ألعاباً أو أرقاماً أو تقييمات — تبقى فارغة حتى يضيفها الأدمن
export const DEFAULT_GAMES: Game[] = [];

export const DEFAULT_SOCIAL_LINKS: SocialLink[] = [
  {
    id: "soc-x",
    platform: "x",
    label: "X (تويتر)",
    handle: "@od3xstudio",
    url: "https://x.com/od3xstudio",
    is_visible: true,
    status: "published",
    sort_order: 1,
  },
  {
    id: "soc-yt",
    platform: "youtube",
    label: "يوتيوب",
    handle: "@OD3xStudio",
    url: "https://youtube.com/@OD3xStudio",
    is_visible: true,
    status: "published",
    sort_order: 2,
  },
  {
    id: "soc-kick",
    platform: "kick",
    label: "كيك",
    handle: "ve-0",
    url: "https://kick.com/ve-0",
    is_visible: true,
    status: "published",
    sort_order: 3,
  },
  {
    id: "soc-discord",
    platform: "discord",
    label: "ديسكورد",
    handle: "مجتمع OD3x",
    url: "https://discord.com/invite/dVjujKcaEt",
    is_visible: true,
    status: "published",
    sort_order: 4,
  },
];

export const DEFAULT_FOUNDERS: Founder[] = [
  {
    id: "founder-od3x",
    name: "od3x",
    role: "المؤسس ومخرج الألعاب",
    bio: "", // فارغة عمداً ليُعبئها الفاوندر من الأدمن
    avatar_url: "/images/mark.webp",
    socials: [
      { platform: "x", label: "X", url: "https://x.com/od3xstudio" },
      { platform: "youtube", label: "يوتيوب", url: "https://youtube.com/@OD3xStudio" },
      { platform: "kick", label: "كيك", url: "https://kick.com/ve-0" },
      { platform: "discord", label: "ديسكورد", url: "https://discord.com/invite/dVjujKcaEt" },
    ],
    is_visible: true,
    status: "published",
    sort_order: 1,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "عام",
    question: "ما هو OD3x Studio؟",
    answer:
      "استديو تصميم ألعاب مستقل يركّز على صناعة ألعاب قصصية فردية بهوية بصرية ثلاثية الأبعاد وتفاصيل سينمائية. يمكنك تحديث هذا النص من لوحة الأدمن.",
    is_visible: true,
    status: "published",
    sort_order: 1,
  },
  {
    id: "faq-2",
    category: "عام",
    question: "أين يمكنني متابعة أخبار التطوير؟",
    answer:
      "نشارك التحديثات واللقطات الجديدة عبر ديسكورد وحساباتنا الرسمية على X ويوتيوب وكيك.",
    is_visible: true,
    status: "published",
    sort_order: 2,
  },
  {
    id: "faq-3",
    category: "الألعاب",
    question: "هل توجد ألعاب منشورة حالياً؟",
    answer:
      "ستُعرض كل الألعاب هنا فور إضافتها ونشرها من لوحة التحكم، مع صفحة تفاصيل ومعرض صور لكل مشروع.",
    is_visible: true,
    status: "published",
    sort_order: 3,
  },
  {
    id: "faq-4",
    category: "التواصل",
    question: "كيف يمكنني التعاون أو التواصل مع الاستديو؟",
    answer:
      "انضم إلى سيرفر ديسكورد الرسمي وتواصل مباشرة مع الفريق، أو راسلنا عبر حساب X الرسمي.",
    is_visible: true,
    status: "published",
    sort_order: 4,
  },
];
