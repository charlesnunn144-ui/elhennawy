export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
}) {
  // Email sending is optional - log for now
  console.log(`[EMAIL] To: ${params.to}, Subject: ${params.subject}`);
  console.log(`[EMAIL] Body: ${params.text}`);
  
  // In production, integrate with an email service like SendGrid, SES, etc.
  // For now, this is a placeholder that logs instead of sending
  return { success: true };
}
