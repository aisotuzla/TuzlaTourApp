import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { attachDatabasePool } from '@neon/functions';
import { parseTriggerDelivery } from '@neon/functions/triggers';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});
attachDatabasePool(pool);

const s3 = new S3Client({
  forcePathStyle: true,
});

const BUCKET_NAME = 'uploads';
const VISION_MODEL = 'gpt-4o-mini';

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'POST' && (url.pathname === '/' || url.pathname === '/triggers/image-uploaded')) {
      let delivery: any;
      try {
        delivery = await parseTriggerDelivery(request);
      } catch {
        return new Response(JSON.stringify({ error: 'Unauthorized trigger delivery' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        });
      }

      const payload = (delivery?.payload ?? delivery ?? {}) as {
        objectKey?: string;
        key?: string;
        bucket?: string;
      };
      const objectKey = payload.objectKey || payload.key;
      const bucket = payload.bucket || BUCKET_NAME;

      if (!objectKey) {
        return new Response(JSON.stringify({ error: 'Missing object key in trigger payload' }), {
          status: 400,
          headers: { 'content-type': 'application/json' },
        });
      }

      await pool.query(
        `INSERT INTO public.images (object_key, status, updated_at)
         VALUES ($1, 'processing', NOW())
         ON CONFLICT (object_key)
         DO UPDATE SET status = 'processing', error = NULL, updated_at = NOW()`,
        [objectKey]
      );

      try {
        const obj = await s3.send(
          new GetObjectCommand({
            Bucket: bucket,
            Key: objectKey,
          })
        );

        const bytes = await obj.Body?.transformToByteArray();
        if (!bytes || bytes.length === 0) {
          throw new Error('Empty object body');
        }

        const contentType = obj.ContentType || 'image/png';
        const base64 = Buffer.from(bytes).toString('base64');
        const dataUrl = `data:${contentType};base64,${base64}`;

        const gatewayBaseUrl = process.env.NEON_AI_GATEWAY_BASE_URL;
        const gatewayToken = process.env.NEON_AI_GATEWAY_TOKEN;
        if (!gatewayBaseUrl || !gatewayToken) {
          throw new Error('NEON_AI_GATEWAY_BASE_URL or NEON_AI_GATEWAY_TOKEN is not configured');
        }

        const aiResponse = await fetch(`${gatewayBaseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${gatewayToken}`,
          },
          body: JSON.stringify({
            model: VISION_MODEL,
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: 'Analyze this image and return JSON with two fields: "summary" (one concise sentence) and "labels" (an array of 2 to 5 short lowercase category tags).',
                  },
                  {
                    type: 'image_url',
                    image_url: { url: dataUrl },
                  },
                ],
              },
            ],
          }),
        });

        if (!aiResponse.ok) {
          const errText = await aiResponse.text();
          throw new Error(`AI Gateway error (${aiResponse.status}): ${errText}`);
        }

        const aiJson = (await aiResponse.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawContent = aiJson.choices?.[0]?.message?.content || '{}';
        const parsed = JSON.parse(rawContent) as {
          summary?: string;
          labels?: string[];
        };

        const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
        const labels = Array.isArray(parsed.labels)
          ? parsed.labels.map((l) => String(l).trim().toLowerCase()).filter(Boolean)
          : [];

        await pool.query(
          `INSERT INTO public.images (object_key, status, summary, labels, error, updated_at)
           VALUES ($1, 'completed', $2, $3, NULL, NOW())
           ON CONFLICT (object_key)
           DO UPDATE SET status = 'completed', summary = $2, labels = $3, error = NULL, updated_at = NOW()`,
          [objectKey, summary, labels]
        );

        console.log('[imageInsights] processed', { objectKey, summary, labels });

        return new Response(JSON.stringify({ ok: true, objectKey, summary, labels }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        await pool.query(
          `INSERT INTO public.images (object_key, status, error, updated_at)
           VALUES ($1, 'failed', $2, NOW())
           ON CONFLICT (object_key)
           DO UPDATE SET status = 'failed', error = $2, updated_at = NOW()`,
          [objectKey, message]
        );
        console.error('[imageInsights] failed', { objectKey, error: message });
        return new Response(JSON.stringify({ ok: false, objectKey, error: message }), {
          status: 500,
          headers: { 'content-type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ ok: true, service: 'image-insights' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  },
};
