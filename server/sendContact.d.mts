export function sendContact(
  body: Record<string, unknown>,
  env: Record<string, string | undefined>,
): Promise<{ status: number; body: { ok: boolean; error?: string } }>
