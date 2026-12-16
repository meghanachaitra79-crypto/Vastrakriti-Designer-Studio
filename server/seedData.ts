/**
 * One-time studio catalog template used exclusively by the administrator-only
 * POST /api/admin/seed endpoint to populate a newly provisioned Cloud Firestore database.
 */

const SEED_IMAGES = {
  traditionalFamily:
    'https://lh3.googleusercontent.com/aida/ALJJyrCo_d2O0vlebMoiWuc5D3PIXM2aBH-JV-INrNuqt9kGjq2Dhzgjq7WAvPFgnw6_q7xOTW_yH7kVGYZ_H7zAnYxIYkp4mL57I4aeFWD9zAWXhASKFt0YzUFJAi3i5OC9bs2NiE8o5MAy61y7A-ev0Xd9HO4aULiXG2C8ik3d8XfX68kYvn9INOd4Od5yvHhnTtmvvL8P0s4NisZ5WOYiEOwEzuL6gVRoDVInzTdJSKFxNHy6mXPpQwhZehez3DZOlxgEB1-BgRdDNg',
  traditionalWedding:
    'https://lh3.googleusercontent.com/aida/ALJJyrAKEdTquBw3EYD00gu4p1X_LBEWsPRsBUAwahqBJFAek9XcMkbSISAe1trJ92o5yVtdBTa5XBWNjj9ekJuZt9_pJ8o6Ti-sAwwgEOb5uxazhrJgdtXH6lBCfuo07ttT--26xhDH4rQqCzdJGeDt-WDe5yD2DkCP9z3w_MNlzUmprKGF62AEfbfz01T55TjC7lLhj5KPVaaSZYMqzR0CskreR6iJp106Bw9R_p3MO0NGWOtd9BIWcZnNxP8mIcy-Mm4FX22KOok53gX7',
  coupleCouture:
    'https://lh3.googleusercontent.com/aida/ALJJyrCSRggBhrrG-sE11O5uKd1qobPQPXSpC5tnhED-o7Fzp8l9puvJbXQRyEE5Ou9CZ4PzYq3xzXArIR5NdnhEPl2GyXulBl0MkoC2YFMlb9KE3J8aTu3M9zC17psoi5bjiu6YvSScIKKE-FZGPaHinee9uUArmkKXiH8q6tmEhbH8-c8R9XCmXIYNv0-hD7mTkaVKyXGqP5glmStQWvurFIJfzzY7XtM3el4AVpyrgUdahyaNWjq79zjXQifebBKmPJAnw_GL',
  westernCouture:
    'https://lh3.googleusercontent.com/aida/ALJJyrCN5Czyy4F2aEhNOElrCHedW_Z_B4ubIZGE3rrymldPzyKSD0g2V0n-tQix6Nx9_-uVEPBCPHI3O44m-EWqU9HdiLQ1YAfuwLn1H0nEzFWCeZVuKGMZJ8ii4OKCexjlPbbAxnoNZYLXnbAqnJGtCsTo2d6o0Pt3-SGnP4wQEFB7Yhgs9acYPbs-ELjgXfeoC0vp1Wy6KkpIzgDjYJed6XSE_iZvvPFs3xhXUqj0lccRzpYLjdIZqvtmxM9OVA1iOslMUg',
  indoWestern:
    'https://lh3.googleusercontent.com/aida/ALJJyrDN3Vvl-VU7JM-Cv1310I8DDYUIDOSHKGEBHhOUCUHc-Sf8q269yoGRg546mNzk__4bi83MIyXS4zj4n2QvOdp5Rs_ZhOC4H9RpRcaI7T9j0nbNShGJyLcKxOVKoJA2NXxkmKVpNIuzFRrMA82GXb9srnPdwhZEGrRWs9oBQ72VACP_lIBdXCRuJ7x7euvrvcN6iwV7G4FB_MRCZkwyJJrEYhgh4FQAgAigl1jgagn70Vn-MzdjKSMjq6WFJZmd4IEbdtPOA_6j9R1k',
  sareeCustomisation:
    'https://lh3.googleusercontent.com/aida/ALJJyrDghSDcGpHgSbtpkO0n2hiKqACWS6YEqayyoZIR8GvfwL1GZ8gFhAFwjH1aIY5hoRLWXxqmY3ULnMnRI7013mjACOyGBlLgfVR8TrdfftcuD5NjIdCiXwXfVpXajkYCwAn4uYFuEfFNKYoY-slo95hRrKaFXCFmgiVNRf9GQlow1U1BnVdbb-IkPlrLWLGGMbO5oj1o8e4uc15Yjtd0GF3UmJ2Yv8oLH8rMFF9UPTJXtBBnr5zt7yjjWSPifyhmqnKZEqFyHiM',
  handPainting:
    'https://lh3.googleusercontent.com/aida/ALJJyrBrfiBg1bxlkasoqo1wcathuqZVClDoQ93_Hf4A-kTk7H4ungu0Dqp0wK5Ss9Dy75tn78iqi2KpLuRKaX_tw9Y7yHwDB-eAnB-Hxxgeef-lyciCQJJklYW_pLONTs1tY4nr4PavuT5Ykl8ofF4xj-fVEbP2j8-_MEq_id_ThUW2wF7CzeIeVTk6hUrR2QtFy-VSdomMriD_KtT3LBW-QY3CUUIkny1t4ImZVX-H_oBvhrHTxN2Hf9xQDPL6i-NxWcM',
  embroidery:
    'https://lh3.googleusercontent.com/aida/ALJJyrCsBK92hljH4MQ0-h4S6CdhBjEx4hTvr7j1yKJbt5mIE4EwuO7NhevnqLafUEjzTaN5StAvpU6rE18hRxBYs9KaokShGG-d8HgH6lEMZ8_bRrAtEQhaAZ2PZxFLsMx0IRsksG0_R--0GCqULZUt4Xaq8meC3kN2tTB5Wwq9QfpapPqaW4oufvpiUxYKY0g8Gu9u8aIVyI1zsY0U0vYpfyD1WwauKgiQSUIGkgomZf1fpk_1Wupz7DPWH45mIRyNKCERQvA',
  bridalBlouse:
    'https://lh3.googleusercontent.com/aida/ALJJyrBYn7_wngJ3JKqf15XkatkJ-njO9-AET1v25F-ONMOAvj1ZvBX6ukAxGGWbxU1xEorafIDRZLqXf8pk5SnizyeIEo-ck_DpVGpUPDOe2Qgvazq5lGhsfaxOBan_VMF7Oe6CwDcEfSVFezjrw_VI3pd2dWYOnbT9m4hsTbn0TmgkxBIW44kMx5eDccuCDiXcV6JGRDcR4Gkes6BYuygz9mSMif-cEMoZ4HtJAionScRsf_En9aoPhjZrlYT8NyKI2dA',
  kidsWear:
    'https://lh3.googleusercontent.com/aida/ALJJyrC-1VtVCG8C7-pXOE61hSOLjWIV5CF6mMJAFcF3ycxn8JDzFydV-M5JE8FbLpDep6oa76skOEFWbPtoGIiyOQAwFwEEEzCDoUo2FjHAMgZV6-ztHD9AYha-tOXGKomi22mllsA5I_xOW7GhyfOyvNwfY341nljgvzMt6eKpWKSdqevLWtSoWqOEo7rt5THs8ZqZcC6ucsXIH_URiJO_Ziqo29x4Pn2llyMaTi5pJ1pjWwW2VuVkui3bqSivKQ',
};

export const INITIAL_STUDIO_SETTINGS = {
  businessEmail: 'vastrakriti0717@gmail.com',
  weekdayHours: '10:30 AM – 7:30 PM',
  sundayHours: '11:00 AM – 7:00 PM',
  homepageHeading: 'Where Tradition Meets Timeless Elegance.',
  homepageDescription:
    'Crafting your imagination into beautiful designs. Discover the art of personalised fashion with Vastrakriti Designer Studio.',
  instagramUrl: 'https://www.instagram.com/vastrakriti/',
  whatsappNumber: '+91 95136 65669',
};

export const INITIAL_SERVICES = [
  {
    id: 'hand-painting',
    name: 'Hand Painting',
    description: 'Artistic hand-painted designs on sarees, blouses and outfits.',
    category: 'Handcraft & Art',
    imageUrl: SEED_IMAGES.handPainting,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: 'embroidery',
    name: 'Embroidery',
    description: 'Detailed embroidery work with beautiful finishing.',
    category: 'Handcraft & Art',
    imageUrl: SEED_IMAGES.embroidery,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: 'bridal-blouse-designing',
    name: 'Bridal Blouse Designing',
    description: 'Premium wedding blouses with full embroidery and bridal detailing.',
    category: 'Bridal Couture',
    imageUrl: SEED_IMAGES.bridalBlouse,
    isActive: true,
    displayOrder: 3,
  },
  {
    id: 'saree-customisation',
    name: 'Saree Customisation',
    description: "Transform customers' own sarees into different customised costumes and outfits.",
    category: 'Custom Tailoring',
    imageUrl: SEED_IMAGES.sareeCustomisation,
    isActive: true,
    displayOrder: 4,
  },
  {
    id: 'kids-wear-customisation',
    name: 'Kids Wear Customisation',
    description: "Specially designed children's outfits tailored for festive comfort.",
    category: 'Custom Tailoring',
    imageUrl: SEED_IMAGES.kidsWear,
    isActive: true,
    displayOrder: 5,
  },
  {
    id: 'indo-western-wear',
    name: 'Indo-Western Wear',
    description: 'A combination of traditional craftsmanship and contemporary fashion.',
    category: 'Contemporary Couture',
    imageUrl: SEED_IMAGES.indoWestern,
    isActive: true,
    displayOrder: 6,
  },
  {
    id: 'western-wear',
    name: 'Western Wear',
    description: 'Personalised western gowns, cocktail dresses, and tailored separates.',
    category: 'Contemporary Couture',
    imageUrl: SEED_IMAGES.westernCouture,
    isActive: true,
    displayOrder: 7,
  },
  {
    id: 'couple-packages',
    name: 'Couple Packages',
    description: 'Coordinated couture outfits styled harmoniously for couples.',
    category: 'Occasion Packages',
    imageUrl: SEED_IMAGES.coupleCouture,
    isActive: true,
    displayOrder: 8,
  },
  {
    id: 'family-packages',
    name: 'Family Packages',
    description: 'Matching and coordinated family outfits for festivals and celebrations.',
    category: 'Occasion Packages',
    imageUrl: SEED_IMAGES.traditionalFamily,
    isActive: true,
    displayOrder: 9,
  },
  {
    id: 'wedding-packages',
    name: 'Wedding Packages',
    description: 'Complete bridal and special occasion wedding outfit customisation.',
    category: 'Bridal Couture',
    imageUrl: SEED_IMAGES.traditionalWedding,
    isActive: true,
    displayOrder: 10,
  },
];

export const INITIAL_COLLECTIONS = [
  {
    id: 'family-package',
    name: 'Family Package',
    description:
      "Harmoniously coordinated silk sarees, kurtas, and children's ensembles crafted for festivals and family milestones with custom colour palettes and matching embroidery.",
    category: 'Traditional Collection' as const,
    imageUrl: SEED_IMAGES.traditionalFamily,
    isPublished: true,
    displayOrder: 1,
  },
  {
    id: 'wedding-package',
    name: 'Wedding Package',
    description:
      'Bespoke bridal trousseaus, zardosi wedding blouses, and heirloom lehengas tailored for Haldi, Mehendi, Sangeet, and Wedding ceremonies.',
    category: 'Traditional Collection' as const,
    imageUrl: SEED_IMAGES.traditionalWedding,
    isPublished: true,
    displayOrder: 2,
  },
  {
    id: 'couple-package',
    name: 'Couple Package',
    description:
      'Thoughtfully paired ethnic ensembles featuring complementary embroidery motifs, custom borders, and cohesive luxury palettes for engagements and receptions.',
    category: 'Traditional Collection' as const,
    imageUrl: SEED_IMAGES.coupleCouture,
    isPublished: true,
    displayOrder: 3,
  },
  {
    id: 'western-wear-col',
    name: 'Western Wear',
    description:
      'Structured evening gowns, cocktail dresses, and tailored separates designed for effortless poise and impeccable fit.',
    category: 'Western Collection' as const,
    imageUrl: SEED_IMAGES.westernCouture,
    isPublished: true,
    displayOrder: 4,
  },
  {
    id: 'indo-western-col',
    name: 'Indo-Western Wear',
    description:
      'Modern draped silhouettes, cape sets, and jumpsuits elevated with hand-embroidered Indian artistry.',
    category: 'Western Collection' as const,
    imageUrl: SEED_IMAGES.indoWestern,
    isPublished: true,
    displayOrder: 5,
  },
  {
    id: 'customised-western-outfits',
    name: 'Customised Western Outfits',
    description:
      'Personalised patterns, luxe fabrics, and custom-tailored fits built around your exact vision.',
    category: 'Western Collection' as const,
    imageUrl: SEED_IMAGES.sareeCustomisation,
    isPublished: true,
    displayOrder: 6,
  },
  {
    id: 'couple-styling',
    name: 'Couple Styling',
    description:
      'Coordinated cocktail, pre-wedding, and reception styling crafted for modern couples.',
    category: 'Western Collection' as const,
    imageUrl: SEED_IMAGES.coupleCouture,
    isPublished: true,
    displayOrder: 7,
  },
];

export const INITIAL_GALLERY = [
  {
    id: 'gal-bridal-blouse',
    title: 'Deep Navy Zardosi Bridal Blouse',
    description:
      'Hand-embroidered bridal velvet blouse with antique gold zardosi and pearl edging.',
    category: 'Bridal Blouses',
    imageUrl: SEED_IMAGES.bridalBlouse,
    isPublished: true,
    displayOrder: 1,
  },
  {
    id: 'gal-wedding-lehenga',
    title: 'Heirloom Wedding Lehenga Ensemble',
    description:
      'Richly crafted bridal trousseau lehenga in deep navy silk and muted champagne accents.',
    category: 'Wedding Designs',
    imageUrl: SEED_IMAGES.traditionalWedding,
    isPublished: true,
    displayOrder: 2,
  },
  {
    id: 'gal-hand-painted-saree',
    title: 'Botanical Hand-Painted Organza Saree',
    description: 'Bespoke lotus motifs hand-painted onto pure ivory organza.',
    category: 'Hand Painting',
    imageUrl: SEED_IMAGES.handPainting,
    isPublished: true,
    displayOrder: 3,
  },
  {
    id: 'gal-resham-zari',
    title: 'Intricate Resham & Zari Detail',
    description: 'Macro view of fine hand-stitched French knots and metallic zari work.',
    category: 'Embroidery',
    imageUrl: SEED_IMAGES.embroidery,
    isPublished: true,
    displayOrder: 4,
  },
  {
    id: 'gal-saree-transform',
    title: 'Heritage Saree Transformation',
    description:
      "Client's heirloom silk saree tailored into a structured contemporary anarkali.",
    category: 'Traditional Wear',
    imageUrl: SEED_IMAGES.sareeCustomisation,
    isPublished: true,
    displayOrder: 5,
  },
  {
    id: 'gal-ivory-cape',
    title: 'Ivory Draped Cape Gown',
    description: 'Structured Indo-Western silhouette with delicate shoulder embroidery.',
    category: 'Indo-Western',
    imageUrl: SEED_IMAGES.indoWestern,
    isPublished: true,
    displayOrder: 6,
  },
  {
    id: 'gal-western-dress',
    title: 'Minimalist Ivory Evening Dress',
    description: 'Custom-tailored contemporary crepe evening wear with champagne beadwork.',
    category: 'Western Wear',
    imageUrl: SEED_IMAGES.westernCouture,
    isPublished: true,
    displayOrder: 7,
  },
  {
    id: 'gal-couple-couture',
    title: 'Royal Navy & Ivory Couple Couture',
    description: 'Coordinated bandhgala and draped reception saree-gown.',
    category: 'Couple Outfits',
    imageUrl: SEED_IMAGES.coupleCouture,
    isPublished: true,
    displayOrder: 8,
  },
  {
    id: 'gal-family-silk',
    title: 'Festive Family Silk Ensemble',
    description: 'Matching ivory and deep navy silk outfits tailored for the whole family.',
    category: 'Family Outfits',
    imageUrl: SEED_IMAGES.traditionalFamily,
    isPublished: true,
    displayOrder: 9,
  },
  {
    id: 'gal-kids-set',
    title: 'Champagne Silk Festive Kids Set',
    description: "Soft-lined bespoke festive outfit crafted for children's comfort.",
    category: 'Kids Wear',
    imageUrl: SEED_IMAGES.kidsWear,
    isPublished: true,
    displayOrder: 10,
  },
];
