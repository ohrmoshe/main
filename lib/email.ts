import "server-only"

// Lazy load Resend only when needed and the API key is available
async function getResend() {
  if (!process.env.RESEND_API_KEY) {
    return null
  }
  const { Resend } = await import("resend")
  return new Resend(process.env.RESEND_API_KEY)
}

const FROM = "Watch & Learn <notifications@watchnlearn.org>"
const ADMIN_EMAIL = "amit@watchnlearn.com"

export async function sendDonorConfirmation(data: {
  name: string
  email: string
  entries: number
  amount: number
  isOneTime: boolean
}) {
  if (!data.email) return

  const subject = "You're entered! Your Watch & Learn drawing details"
  const entryText = `${data.entries} ${data.entries === 1 ? "entry" : "entries"}`
  const planText = data.isOneTime
    ? `${entryText} in this month's drawing`
    : `${entryText} in every monthly drawing`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background-color: #0e2a2a; color: #f5efe6; padding: 32px; border-radius: 12px;">
      <h1 style="color: #c89b5c; font-size: 26px; margin: 0 0 8px;">Thank You, ${data.name}!</h1>
      <p style="color: #e8e0d2; font-size: 16px; line-height: 1.6;">
        Your ${data.isOneTime ? "one-time donation" : "monthly donation"} has been received and you now have
        <strong style="color: #d9b87a;">${planText}</strong>. Good luck!
      </p>

      <div style="background-color: #143434; border: 1px solid rgba(200,155,92,0.3); border-radius: 10px; padding: 20px; margin: 24px 0;">
        <h2 style="color: #c89b5c; font-size: 18px; margin: 0 0 12px;">Join the Live Drawing on Zoom</h2>
        <p style="color: #e8e0d2; font-size: 15px; line-height: 1.6; margin: 0 0 12px;">
          The winner is announced live each month. Join us:
        </p>
        <p style="margin: 0 0 8px;">
          <a href="https://us05web.zoom.us/j/8346375415?pwd=WTe0FDM1XOsbl5trcaFH6QyI7dxQfX.1&omn=83760257446"
             style="color: #d9b87a; font-size: 15px; word-break: break-all;">
            https://us05web.zoom.us/j/8346375415
          </a>
        </p>
        <p style="color: #e8e0d2; font-size: 15px; margin: 4px 0;"><strong>Meeting ID:</strong> 834 637 5415</p>
        <p style="color: #e8e0d2; font-size: 15px; margin: 4px 0;"><strong>Passcode:</strong> ohrmoshe</p>
      </div>

      <div style="background-color: #143434; border: 1px solid rgba(200,155,92,0.3); border-radius: 10px; padding: 20px; margin: 24px 0;">
        <h2 style="color: #c89b5c; font-size: 18px; margin: 0 0 12px;">Join Our WhatsApp Group</h2>
        <p style="color: #e8e0d2; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          Get all drawing updates, winner announcements, and news in our WhatsApp group.
        </p>
        <a href="https://chat.whatsapp.com/J2arFjg7VTf8KdMvkPEGu2"
           style="display: inline-block; background-color: #c89b5c; color: #0e2a2a; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 15px;">
          Join the WhatsApp group
        </a>
        <p style="margin: 12px 0 0;">
          <a href="https://chat.whatsapp.com/J2arFjg7VTf8KdMvkPEGu2" style="color: #d9b87a; font-size: 13px; word-break: break-all;">
            chat.whatsapp.com/J2arFjg7VTf8KdMvkPEGu2
          </a>
        </p>
      </div>

      <p style="color: #b9b0a2; font-size: 13px; line-height: 1.6;">
        A project by Kollel Ohr Moshe. Thank you for supporting Torah education.
      </p>
    </div>
  `

  try {
    const resend = await getResend()
    if (!resend) {
      console.log(`[EMAIL SKIPPED] No RESEND_API_KEY configured - donor confirmation not sent`)
      return
    }
    await resend.emails.send({ from: FROM, to: data.email, subject, html })
    console.log(`[EMAIL SENT] Donor confirmation to ${data.email}`)
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send donor confirmation:`, error)
  }
}

export async function sendRenewalConfirmation(data: {
  name: string
  email: string
  entries: number
  amount: number
}) {
  if (!data.email) return

  const safeName = escapeHtml(data.name || "there")
  const entryText = data.entries > 0 ? `${data.entries} ${data.entries === 1 ? "entry" : "entries"}` : "your entries"
  const amountText = data.amount.toFixed(2).replace(/\.00$/, "")
  const subject = "You're in this month's Watch & Learn drawing"

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background-color: #0e2a2a; color: #f5efe6; padding: 32px; border-radius: 12px;">
      <h1 style="color: #c89b5c; font-size: 26px; margin: 0 0 8px;">Thank you, ${safeName}!</h1>
      <p style="color: #e8e0d2; font-size: 16px; line-height: 1.6;">
        Your monthly donation of <strong style="color: #d9b87a;">$${amountText}</strong> was received.
        You are entered in this month's drawing with
        <strong style="color: #d9b87a;">${entryText}</strong>. Good luck!
      </p>

      <div style="background-color: #143434; border: 1px solid rgba(200,155,92,0.3); border-radius: 10px; padding: 20px; margin: 24px 0;">
        <h2 style="color: #c89b5c; font-size: 18px; margin: 0 0 12px;">Join the Live Drawing on Zoom</h2>
        <p style="color: #e8e0d2; font-size: 15px; line-height: 1.6; margin: 0 0 12px;">
          The winner is announced live each month. Join us:
        </p>
        <p style="margin: 0 0 8px;">
          <a href="https://us05web.zoom.us/j/8346375415?pwd=WTe0FDM1XOsbl5trcaFH6QyI7dxQfX.1&omn=83760257446"
             style="color: #d9b87a; font-size: 15px; word-break: break-all;">
            https://us05web.zoom.us/j/8346375415
          </a>
        </p>
        <p style="color: #e8e0d2; font-size: 15px; margin: 4px 0;"><strong>Meeting ID:</strong> 834 637 5415</p>
        <p style="color: #e8e0d2; font-size: 15px; margin: 4px 0;"><strong>Passcode:</strong> ohrmoshe</p>
      </div>

      <p style="margin: 24px 0;">
        <a href="https://chat.whatsapp.com/J2arFjg7VTf8KdMvkPEGu2"
           style="display: inline-block; background-color: #c89b5c; color: #0e2a2a; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 15px;">
          Join the WhatsApp group
        </a>
      </p>

      <p style="color: #b9b0a2; font-size: 13px; line-height: 1.6;">
        Your gift renews monthly and you can cancel anytime. Questions? Email
        <a href="mailto:amit@watchnlearn.com" style="color: #d9b87a;">amit@watchnlearn.com</a>.
        A project by Kollel Ohr Moshe. Thank you for supporting Torah education.
      </p>
    </div>
  `

  try {
    const resend = await getResend()
    if (!resend) {
      console.log(`[EMAIL SKIPPED] No RESEND_API_KEY configured - renewal confirmation not sent`)
      return
    }
    await resend.emails.send({ from: FROM, to: data.email, subject, html })
    console.log(`[EMAIL SENT] Renewal confirmation to ${data.email}`)
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send renewal confirmation:`, error)
  }
}

export async function sendAdminNotification(
  type: "new_subscription" | "cancellation" | "one_time",
  data: { name: string; email: string; entries: number; amount: number }
) {
  const subject =
    type === "new_subscription"
      ? `New Subscription: ${data.name} - ${data.entries} entries ($${data.amount}/mo)`
      : type === "one_time"
        ? `New One-Time Donation: ${data.name} - $${data.amount}`
        : `Subscription Cancelled: ${data.name}`

  const html =
    type === "new_subscription"
      ? `
      <h2>New Monthly Subscription</h2>
      <p><strong>Name:</strong> ${data.name}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Entries:</strong> ${data.entries}</p>
      <p><strong>Amount:</strong> $${data.amount}/month</p>
      <p>This donor has been automatically added to the raffle database.</p>
    `
      : type === "one_time"
        ? `
      <h2>New One-Time Donation</h2>
      <p><strong>Name:</strong> ${data.name}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Entries:</strong> ${data.entries}</p>
      <p><strong>Amount:</strong> $${data.amount}</p>
      <p>This donor has been added to this month's raffle.</p>
    `
        : `
      <h2>Subscription Cancelled</h2>
      <p><strong>Name:</strong> ${data.name}</p>
      <p><strong>Email:</strong> ${data.email}</p>
      <p><strong>Entries:</strong> ${data.entries}</p>
      <p><strong>Amount:</strong> $${data.amount}/month</p>
      <p>This donor has been marked as cancelled and will not be entered in future raffles.</p>
    `

  try {
    const resend = await getResend()
    if (!resend) {
      console.log(`[EMAIL SKIPPED] No RESEND_API_KEY configured - ${type} notification not sent`)
      return
    }
    await resend.emails.send({ from: FROM, to: ADMIN_EMAIL, subject, html })
    console.log(`[EMAIL SENT] ${type} notification to ${ADMIN_EMAIL}`)
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send ${type} notification:`, error)
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

// FIX (#2): magic-link email so a donor proves they control the email before cancelling.
export async function sendCancelLinkEmail(email: string, name: string, link: string) {
  if (!email) return
  const safeName = escapeHtml(name || "there")
  const subject = "Manage your Watch & Learn subscription"
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background-color: #0e2a2a; color: #f5efe6; padding: 32px; border-radius: 12px;">
      <h1 style="color: #c89b5c; font-size: 24px; margin: 0 0 12px;">Manage your subscription</h1>
      <p style="color: #e8e0d2; font-size: 16px; line-height: 1.6;">
        Hi ${safeName}, you (or someone using your email) asked to manage your Watch &amp; Learn subscription.
        Click below to view or cancel it. This link expires in 30 minutes.
      </p>
      <p style="margin: 24px 0;">
        <a href="${link}" style="display: inline-block; background-color: #c89b5c; color: #0e2a2a; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">
          View / cancel my subscription
        </a>
      </p>
      <p style="color: #b9b0a2; font-size: 13px; line-height: 1.6;">
        If you didn't request this, you can safely ignore this email — no changes will be made.
      </p>
    </div>
  `
  try {
    const resend = await getResend()
    if (!resend) {
      console.log(`[EMAIL SKIPPED] No RESEND_API_KEY configured - cancel link not sent`)
      return
    }
    await resend.emails.send({ from: FROM, to: email, subject, html })
    console.log(`[EMAIL SENT] Cancel link to ${email}`)
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send cancel link:`, error)
  }
}
