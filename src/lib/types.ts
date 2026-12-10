export type Division = "sarees" | "home";

export type VariantOption = {
  id: string;
  label: string;
  swatch?: string;
  price?: number;
  mrp?: number;
  stock: number;
};

export type VariantGroup = {
  name: string;
  type: "colour" | "size" | "length";
  options: VariantOption[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  division: Division;
  categoryId: string;
  collectionSlugs: string[];
  price: number;
  mrp?: number;
  fabric: string;
  pattern: string;
  colour: string;
  occasion?: string;
  material: string;
  description: string;
  care: string;
  dimensions: string;
  images: string[];
  variants: VariantGroup[];
  stock: number;
  bestseller: boolean;
  newArrival: boolean;
  published: boolean;
  placeholderImages?: boolean;
  createdAt: string;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  division: Division;
  parentSlug: string | null;
  tagline: string;
  intro: string;
  bannerImage: string;
  cardImage: string;
  order: number;
  seoTitle: string;
  seoDescription: string;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  readingTime: string;
  heroImage: string;
  excerpt: string;
  body: string;
  published: boolean;
  updatedAt: string;
};

export type Coupon = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  active: boolean;
  usageLimit: number;
  used: number;
  expiresAt?: string;
  description: string;
};

export type PinCode = {
  code: string;
  city: string;
  days: number;
  cod: boolean;
};

export type DeliveryConfig = {
  localPins: PinCode[];
  localCharge: number;
  localFreeAbove: number;
  nationalCharge: number;
  nationalFreeAbove: number;
  nationalDays: string;
  codEnabled: boolean;
  codCharge: number;
  panIndiaEnabled: boolean;
  cutoffNote: string;
};

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  variantLabel: string;
  sku: string;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded" | "cod_due";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
  couponCode?: string;
  customer: { name: string; email: string; phone: string };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    notes?: string;
  };
  delivery: { zone: "local" | "national"; estimate: string };
  payment: {
    method: "razorpay" | "cod";
    status: PaymentStatus;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  };
  status: OrderStatus;
  timeline: { at: string; label: string }[];
  userId?: string;
  trackingNote?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: "customer" | "admin";
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  name: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  verifiedPurchase: boolean;
  approved: boolean;
};

export type SiteContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroTagline: string;
  heroSubtitle: string;
  statementTitle: string;
  statementBody: string;
  brandStoryTitle: string;
  brandStoryBody: string;
  brandStoryNote: string;
  aboutIntro: string;
  aboutBody: string;
  whatsapp: string;
  phone: string;
  email: string;
  instagramUrl: string;
  instagramHandle: string;
  city: string;
  supportHours: string;
  announcement: string;
  faqs: { q: string; a: string }[];
  policies: { shipping: string; returns: string; privacy: string; terms: string };
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  at: string;
  read: boolean;
};

export type DB = {
  products: Product[];
  categories: Category[];
  articles: Article[];
  coupons: Coupon[];
  orders: Order[];
  users: User[];
  reviews: Review[];
  delivery: DeliveryConfig;
  content: SiteContent;
  newsletter: { email: string; at: string }[];
  messages: ContactMessage[];
};

export type CartLine = {
  productId: string;
  slug: string;
  qty: number;
  variant: Record<string, string>;
};
