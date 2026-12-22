import { z } from 'zod'
import { contact } from '@/data/site'
const email = z.string().trim().max(254).email('Enter a valid email address.')
const line = z
  .string()
  .trim()
  .max(120)
  .regex(/^[^\r\n]*$/, 'Use one line.')
const choice = (items: string[]) => z.string().refine((v) => items.includes(v), 'Choose an option.')
export const newsletter = z.object({ email, website: z.string().max(0) })
export const enquiry = newsletter.extend({
  name: line.min(2, 'Enter your full name.'),
  phone: z
    .string()
    .trim()
    .regex(/^(?:(?=(?:\D*\d){7})\+?[\d(). -]{7,24})?$/, 'Check your phone number.')
    .optional(),
  company: line.optional(),
  service: choice(contact.options.service),
  engagement: choice(contact.options.engagement),
  budget: choice(contact.options.budget),
  details: z.string().trim().min(10, 'Please share at least 10 characters.').max(4000),
})
export type Enquiry = z.infer<typeof enquiry>
