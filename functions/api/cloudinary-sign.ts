interface CloudflarePagesContext {
  request: Request;
  env: Record<string, string | undefined>;
}

async function sha1Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const {env} = context;
  const cloudName = (env.CLOUDINARY_CLOUD_NAME || env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (env.CLOUDINARY_API_SECRET || '').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return new Response(
      JSON.stringify({
        configured: false,
        error: 'Signed Cloudinary variables are not configured on this server.',
      }),
      {
        status: 200,
        headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'},
      },
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'banbatt';
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = await sha1Hex(`${paramsToSign}${apiSecret}`);

  return new Response(
    JSON.stringify({
      configured: true,
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder,
    }),
    {
      status: 200,
      headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'},
    },
  );
}
