import Stripe from 'stripe'

export const stripe = new Stripe(process.env['STRIPE_SECRET_KEY'] ?? '', {
  apiVersion: '2023-10-16' as const,
})

export const PLANS = {
  free: {
    events: 10000,
    price: 0,
    priceId: null,
  },
  pro: {
    events: 100000,
    price: 900, // cents
    priceId: process.env['STRIPE_PRICE_PRO'],
  },
} as const

export type PlanTier = keyof typeof PLANS
