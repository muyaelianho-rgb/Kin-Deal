export function mailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.MAIL_FROM?.trim());
}

export async function sendResetEmail(to: string, link: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.MAIL_FROM?.trim() ?? "";
  if (!key || !from) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Kin Deal — réinitialisation du mot de passe",
      text: `Un lien pour choisir un nouveau mot de passe Kin Deal est valable 30 minutes et ne sert qu’une fois :\n\n${link}\n\nSi vous n’avez pas demandé ce lien, ignorez ce message.`,
    }),
  });
  return response.ok;
}
