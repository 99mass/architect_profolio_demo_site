import { createServiceRoleClient } from '@/lib/supabase/server'
import { sendEmail } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const { id, response } = await request.json()
    if (!id || !response) {
      return Response.json({ error: 'Missing id or response' }, { status: 400 })
    }

    const supabase = createServiceRoleClient()

    // Get the original request to obtain the email
    const { data: rows, error: selectError } = await supabase
      .from('quote_requests')
      .select('*')
      .eq('id', id)
      .limit(1)

    if (selectError) {
      console.error('Supabase select error:', selectError)
      return Response.json({ error: 'DB error' }, { status: 500 })
    }

    const original = (rows && rows[0]) || null
    if (!original) {
      return Response.json({ error: 'Request not found' }, { status: 404 })
    }

    // Save the response and mark as responded
    const { error: updateError } = await supabase
      .from('quote_requests')
      .update({ response, status: 'responded', responded_at: new Date().toISOString() })
      .eq('id', id)

    if (updateError) {
      console.error('Supabase update error:', updateError)
      // continue to try sending email even if update fails
    }

    // Send email to client using Gmail SMTP (app password)
    const owner = process.env.GMAIL_USER
    const sendResult = await sendEmail({
      to: original.email,
      from: owner,
      replyTo: owner,
      subject: `Réponse à votre demande de devis - Rassoul Bat BTP`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width:600px; margin:0 auto; padding:20px;">
          <h2 style="color:#B87333">Réponse à votre demande de devis</h2>
          <p>Bonjour ${original.name},</p>
          <div style="margin:20px 0; padding:15px; background:#f7f7f7; border-radius:6px;">
            <p style="white-space:pre-wrap">${response}</p>
          </div>
          <p>Vous pouvez répondre directement à cet email pour nous contacter.</p>
        </div>
      `,
    })
    if (sendResult.success) {
      console.log('✓ Reply email sent to client:', original.email)
    } else {
      // Do NOT fallback to owner. Log the error and return failure to caller.
      console.error('✗ Reply email failed to send to client:', sendResult.error)
      return Response.json({ success: false, error: 'Email send failed' }, { status: 502 })
    }

    return Response.json({ success: true, message: 'Réponse envoyée au client' }, { status: 200 })
  } catch (err) {
    console.error('Reply error:', err)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
