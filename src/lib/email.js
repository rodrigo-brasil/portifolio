const { VITE_APP_SERVICE, VITE_APP_TEMPLATE_ID, VITE_APP_USER_ID } = import.meta.env;

// Sends the message through the EmailJS REST API. Throws unless it was accepted.
export async function sendEmail({ name, email, subject, message }) {
  if (!VITE_APP_SERVICE || !VITE_APP_TEMPLATE_ID || !VITE_APP_USER_ID) {
    throw new Error('EmailJS is not configured');
  }

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: VITE_APP_SERVICE,
      template_id: VITE_APP_TEMPLATE_ID,
      user_id: VITE_APP_USER_ID,
      template_params: { name, email, subject, message },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) throw new Error(`EmailJS answered ${response.status}`);
}
