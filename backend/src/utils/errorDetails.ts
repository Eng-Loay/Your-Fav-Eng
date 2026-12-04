/**
 * Build a JSON-safe description of a caught error for API responses.
 *
 * The `errors` field of ApiResponse.error is otherwise always null, which makes a generic
 * 500 ("Failed to ...") impossible to diagnose from the client. Include the Prisma error
 * code/meta when present — they identify the exact failure (e.g. P2028 transaction timeout,
 * P2002 unique constraint, P2022 missing column) — and the stack only outside production.
 */
export function errorDetails(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    const prismaErr = err as Error & { code?: string; meta?: unknown };
    const details: Record<string, unknown> = {
      name: err.name,
      message: err.message,
    };
    if (prismaErr.code) details.code = prismaErr.code;
    if (prismaErr.meta !== undefined) details.meta = prismaErr.meta;
    if (process.env.NODE_ENV !== 'production') details.stack = err.stack;
    return details;
  }
  return { message: String(err) };
}
