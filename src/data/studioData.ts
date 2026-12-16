export type CollectionCategory = 'Traditional Collection' | 'Western Collection';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollectionItem {
  id: string;
  name: string;
  description: string;
  category: CollectionCategory;
  imageUrl: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export type EnquiryStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface EnquiryInput {
  customerName: string;
  phone: string;
  email: string;
  requestedService: string;
  preferredDate: string;
  message: string;
}

export interface EnquiryRecord extends EnquiryInput {
  id: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudioSettings {
  id?: string;
  businessEmail: string;
  weekdayHours: string;
  sundayHours: string;
  homepageHeading: string;
  homepageDescription: string;
  instagramUrl: string;
  whatsappNumber: string;
  updatedAt?: string;
}

export const STUDIO_BRAND = {
  studioName: 'Vastrakriti',
  studioSubtitle: 'Designer Studio',
  heroEyebrow: 'Bespoke Indian Couture',
  aboutEyebrow: 'About Vastrakriti',
  aboutHeadline: 'Heritage Craftsmanship, Tailored to Your Story',
  aboutParagraph1:
    'Vastrakriti is a designer studio dedicated to transforming traditional craftsmanship into beautiful, personalised fashion. With 5–6 years of designing experience and 3 years of studio presence, we specialise in creating outfits that reflect individuality, elegance and creativity.',
  aboutParagraph2:
    'From intricate bridal embroidery to personalised everyday fashion, every design is crafted with attention to detail and a passion for perfection.',
};

export const STATIC_EDITORIAL_MEDIA = {
  aboutCraft:
    'https://lh3.googleusercontent.com/aida/ALJJyrCuSM62EZ1BN1XDxFdKt4HYMR-5g7usaGatO27D2R0YFpdiRJ98ld1bJ5ZkkpKT2lL3mkmQ-hD7usTwHwPdoQiv4MwD1YdybjvRfiuVs6NUw5P9cKOHBjsUDNSxSBr7eRBgkYTloJQ5nclFEyCdOt5gnihUvEJyEagvQpO-UDjsp-bpAbdCj00yx3Vw1b2PfeeXKb4yrS9N2ynGM0zi-C9NHsA7dCRVLdECa0uEwQhDyrDwkZ47Kc5b-9V_uMdl',
  parallaxEmbroidery:
    'https://lh3.googleusercontent.com/aida/ALJJyrCsBK92hljH4MQ0-h4S6CdhBjEx4hTvr7j1yKJbt5mIE4EwuO7NhevnqLafUEjzTaN5StAvpU6rE18hRxBYs9KaokShGG-d8HgH6lEMZ8_bRrAtEQhaAZ2PZxFLsMx0IRsksG0_R--0GCqULZUt4Xaq8meC3kN2tTB5Wwq9QfpapPqaW4oufvpiUxYKY0g8Gu9u8aIVyI1zsY0U0vYpfyD1WwauKgiQSUIGkgomZf1fpk_1Wupz7DPWH45mIRyNKCERQvA',
};

export const ABOUT_HIGHLIGHTS = [
  { value: '5–6 Yrs', label: 'Designing Experience', isHeadline: true },
  { value: '3 Years', label: 'Studio Presence', isHeadline: true },
  { value: '100%', label: 'Customised Designs', isHeadline: false },
  { value: 'Bespoke', label: 'Traditional & Modern', isHeadline: false },
];

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  businessEmail: 'vastrakriti0717@gmail.com',
  weekdayHours: '10:30 AM – 7:30 PM',
  sundayHours: '11:00 AM – 7:00 PM',
  homepageHeading: 'Where Tradition Meets Timeless Elegance.',
  homepageDescription:
    'Crafting your imagination into beautiful designs. Discover the art of personalised fashion with Vastrakriti Designer Studio.',
  instagramUrl: 'https://www.instagram.com/vastrakriti/',
  whatsappNumber: '+91 95136 65669',
};

export function formatWhatsAppUrl(whatsappNumber: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '');
  return digits ? `https://wa.me/${digits}` : 'https://wa.me/919513665669';
}

export function formatTelHref(whatsappNumber: string): string {
  const cleaned = whatsappNumber.replace(/[^0-9+]/g, '');
  return cleaned ? `tel:${cleaned}` : 'tel:+919513665669';
}

export function extractInstagramHandle(instagramUrl: string): string {
  try {
    const parsed = new URL(instagramUrl);
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    return segment ? `@${segment}` : '@vastrakriti';
  } catch {
    return '@vastrakriti';
  }
}
