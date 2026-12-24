export const corsHeaders = {
  // Safe with '*': requests authenticate with a bearer token, never cookies.
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/** An error whose message is safe to show to the caller. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Wraps a POST handler with CORS, method checks and error responses that leak no internals. */
export function servePost(name: string, handler: (request: Request) => Promise<Response>) {
  Deno.serve(async (request) => {
    if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
    if (request.method !== 'POST') {
      return json({ error: { code: 'method_not_allowed', message: 'Use POST.' } }, 405);
    }
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: { code: error.code, message: error.message } }, error.status);
      }
      console.error(`${name} failed`, error);
      return json(
        { error: { code: 'internal', message: 'Something went wrong. Please try again.' } },
        500,
      );
    }
  });
}
