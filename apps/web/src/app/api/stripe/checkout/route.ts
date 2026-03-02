import { NextRequest, NextResponse } from 'next/server'
import { auth } from '../../../../auth'
import { stripe, PLANS } from '../../../../lib/stripe'
import { getDb, subscriptions, users, eq } from '@errorkit/db'

export async function POST(_req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = getDb()
  const [user] = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1)
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, session.user.id))
    .limit(1)

  const priceId = PLANS.pro.priceId
  if (!priceId) {
    return NextResponse.json({ error: 'Stripe Pro plan not configured' }, { status: 500 })
  }

  const appUrl = process.env['NEXT_PUBLIC_APP_URL'] ?? 'https://errorkit.threestack.io'

  const checkoutSession = await stripe.checkout.sessions.create({
    customer_email: sub?.stripeCustomerId ? undefined : user.email,
    customer: sub?.stripeCustomerId ?? undefined,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?upgraded=true`,
    cancel_url: `${appUrl}/pricing`,
    metadata: {
      userId: session.user.id,
    },
  })

  return NextResponse.json({ url: checkoutSession.url })
}
