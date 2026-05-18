import nodemailer from 'nodemailer'

// Configure Nodemailer with Gmail SMTP (App Password)
// Recommended: create an app password in your Google account and set env vars below
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER || '',
    pass: process.env.GMAIL_APP_PASSWORD || '',
  },
})

export async function sendEmail(options: {
  to: string
  from?: string
  subject: string
  html: string
  replyTo?: string
}) {
  try {
    const owner = process.env.GMAIL_USER
    const result = await transporter.sendMail({
      from: options.from || owner,
      to: options.to,
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    })
    console.log('✓ Email sent:', result.messageId)
    return { success: true, messageId: result.messageId }
  } catch (error) {
    console.error('✗ Email error:', error)
    return { success: false, error }
  }
}
