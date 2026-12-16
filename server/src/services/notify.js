// Email notifications via nodemailer (optional dependency). Never blocks or fails the request.
let transport;
async function getTransport() {
  if (transport !== undefined) return transport;
  if (!process.env.SMTP_HOST) return (transport = null);
  try {
    const nodemailer = (await import('nodemailer')).default;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  } catch {
    console.warn('[notify] nodemailer not installed; emails disabled (npm i nodemailer)');
    transport = null;
  }
  return transport;
}

export async function sendEmail({ to, subject, text }) {
  try {
    const t = await getTransport();
    if (!t) return console.log(`[EMAIL-DISABLED] to=${to} subject="${subject}"`);
    await t.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
  } catch (e) {
    console.error('[notify] email failed:', e.message);
  }
}

export const notifyNewInquiry = ({ producer, buyer, listing, quantityWanted, message }) =>
  sendEmail({
    to: producer.email,
    subject: `New order request: ${listing.title}`,
    text: `${buyer.name} (${buyer.location}) wants ${quantityWanted ? quantityWanted + ' ' + listing.unit : 'this item'}.\n\n"${message}"\n\nContact: ${buyer.phone} / ${buyer.email}\nLog in to accept or decline.`,
  });

export const notifyInquiryStatus = ({ buyer, producer, listing, status, producerNote }) =>
  sendEmail({
    to: buyer.email,
    subject: `Your request was ${status}: ${listing.title}`,
    text: `${producer.name} ${status} your request for "${listing.title}".${producerNote ? `\n\nNote: ${producerNote}` : ''}\nProducer phone: ${producer.phone}`,
  });
