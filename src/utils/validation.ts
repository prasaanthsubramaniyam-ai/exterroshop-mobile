import {z} from 'zod';
import {COMPANY_EMAIL_DOMAIN} from '../constants';

export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .endsWith(COMPANY_EMAIL_DOMAIN, `Only ${COMPANY_EMAIL_DOMAIN} emails are allowed`),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const productDetailsSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000),
  price: z
    .number({invalid_type_error: 'Price must be a number'})
    .min(1, 'Price must be greater than 0')
    .max(10000000, 'Price is too high'),
  category: z.string().min(1, 'Please select a category'),
  brand: z.string().optional(),
  model: z.string().optional(),
  year: z.number().min(1990).max(new Date().getFullYear()).optional(),
  fuelType: z.string().optional(),
  kmDriven: z.number().min(0).optional(),
  condition: z.string().min(1, 'Please select a condition'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type ProductDetailsFormData = z.infer<typeof productDetailsSchema>;
