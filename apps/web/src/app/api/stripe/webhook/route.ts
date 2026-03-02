import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '../../../../lib/stripe'
import { getDb, subscriptions, eq } from '@errorkit/db'
import type Stripe from 'stripe'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')
  const webhookSecret = process.env['STRIPE_WEBHOOK_SECRET']

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    console.error('[stripe/webhook] signature verification failed', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const db = getDb()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.['userId']
        if (!userId) break

        const stripeCustomerId = session.customer as string
        const stripeSubscriptionId = session.subscription as string

        // Fetch the subscription to get period end
        const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId)

        await db
          .insert(subscriptions)
          .values({
            userId,
            tier: 'pro',
            status: 'active',
            stripeCustomerId,
            stripeSubscriptionId,
            currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
          })
          .onConflictDoUpdate({
            target: subscriptions.userId,
            set: {
              tier: 'pro',
              status: 'active',
              stripeCustomerId,
              stripeSubscriptionId,
              currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
            },
          })
        break
      }

      case 'customer.subscription.updated': {
        const stripeSub = event.data.object as Stripe.Subscription
        const stripeCustomerId = stripeSub.customer as string
        const [sub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeCustomerId, stripeCustomerId))
          .limit(1)

        if (sub) {
          await db
            .update(subscriptions)
            .set({
              status: stripeSub.status,
              currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
            })
            .where(eq(subscriptions.id, sub.id))
        }
        break
      }

      case 'customer.subscription.deleted': {
        const stripeSub = event.data.object as Stripe.Subscription
        const stripeCustomerId = stripeSub.customer as string
        const [sub] = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeCustomerId, stripeCustomerId))
          .limit(1)

        if (sub) {
          await db
            .update(subscriptions)
            .set({ tier: 'free', status: 'canceled' })
            .where(eq(subscriptions.id, sub.id))
        }
        break
      }
    }
  } catch (err) {
    console.error('[stripe/webhook] handler error', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
