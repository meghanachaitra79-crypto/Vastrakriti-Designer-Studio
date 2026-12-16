import { z } from 'zod';

const HTTPS_URL_REGEX = /^https:\/\/.+/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,25}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export const docIdSchema = z
  .string()
  .regex(DOC_ID_REGEX, 'Document ID must contain only letters, numbers, hyphens, or underscores.');

const httpsUrlSchema = z
  .string()
  .trim()
  .min(10, 'Image URL must be at least 10 characters.')
  .max(1000, 'Image URL must be at most 1000 characters.')
  .regex(HTTPS_URL_REGEX, 'Image URL must start with https://');

export const serviceInputSchema = z
  .object({
    name: z.string().trim().min(2, 'Service name is required.').max(100),
    description: z.string().trim().min(5, 'Service description is required.').max(500),
    category: z.string().trim().min(2, 'Service category is required.').max(60),
    imageUrl: httpsUrlSchema,
    isActive: z.boolean().default(true),
    displayOrder: z.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const collectionInputSchema = z
  .object({
    name: z.string().trim().min(2, 'Collection name is required.').max(100),
    description: z.string().trim().min(5, 'Collection description is required.').max(1000),
    category: z.enum(['Traditional Collection', 'Western Collection']),
    imageUrl: httpsUrlSchema,
    isPublished: z.boolean().default(true),
    displayOrder: z.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const galleryInputSchema = z
  .object({
    title: z.string().trim().min(2, 'Title is required.').max(120),
    description: z.string().trim().min(5, 'Description is required.').max(500),
    category: z.string().trim().min(2, 'Category is required.').max(60),
    imageUrl: httpsUrlSchema,
    isPublished: z.boolean().default(true),
    displayOrder: z.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const enquiryCreateSchema = z
  .object({
    customerName: z.string().trim().min(2, 'Full name is required.').max(100),
    phone: z
      .string()
      .trim()
      .min(7, 'Valid phone number is required.')
      .max(25)
      .regex(PHONE_REGEX, 'Please enter a valid contact number.'),
    email: z
      .string()
      .trim()
      .min(5, 'Valid email address is required.')
      .max(150)
      .regex(EMAIL_REGEX, 'Please enter a valid email address.'),
    requestedService: z.string().trim().min(2, 'Requested service must be selected.').max(100),
    preferredDate: z
      .string()
      .trim()
      .regex(DATE_REGEX, 'Preferred date must be in YYYY-MM-DD format.'),
    message: z
      .string()
      .trim()
      .min(5, 'Please share your occasion or design requirements.')
      .max(2000),
  })
  .strict();

export const enquiryStatusUpdateSchema = z
  .object({
    status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']),
    adminNotes: z.string().trim().max(1000).default(''),
  })
  .strict();

export const studioSettingsSchema = z
  .object({
    businessEmail: z
      .string()
      .trim()
      .min(5, 'Business email is required.')
      .max(150)
      .regex(EMAIL_REGEX, 'Invalid email address.'),
    weekdayHours: z.string().trim().min(3, 'Weekday hours are required.').max(80),
    sundayHours: z.string().trim().min(3, 'Sunday hours are required.').max(80),
    homepageHeading: z.string().trim().min(5, 'Homepage heading is required.').max(160),
    homepageDescription: z.string().trim().min(10, 'Homepage description is required.').max(400),
    instagramUrl: z
      .string()
      .trim()
      .min(10, 'Instagram URL must start with https://')
      .max(200)
      .regex(HTTPS_URL_REGEX, 'Instagram URL must start with https://'),
    whatsappNumber: z
      .string()
      .trim()
      .min(7, 'WhatsApp number is required.')
      .max(25)
      .regex(PHONE_REGEX, 'Please enter a valid WhatsApp/phone number.'),
  })
  .strict();

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return 'Invalid request payload.';
  const field = first.path.length > 0 ? `${first.path.join('.')}: ` : '';
  return `${field}${first.message}`;
}
