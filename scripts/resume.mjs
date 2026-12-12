import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const resumePath = '/assets/SwastikaSinhaResumé.pdf';
export const publishedResume = new URL(resumePath, 'https://swastikasinha.vercel.app/').href;

// A Git checkout has no PDF. Copy the one served by the previous deployment
// into the static output so visitors never depend on a second runtime fetch.
async function previousResume() {
  const response = await fetch(publishedResume, {
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('application/pdf')) {
    throw new Error('Published résumé unavailable. Supply RESUME_PDF_BASE64 to restore it.');
  }
  return Buffer.from(await response.arrayBuffer());
}

export async function includeResume(output) {
  const destination = join(output, resumePath.slice(1));
  let bytes;
  if (process.env.RESUME_PDF_BASE64) {
    bytes = Buffer.from(process.env.RESUME_PDF_BASE64, 'base64');
  } else {
    try {
      bytes = await readFile(destination);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      bytes = await previousResume();
    }
  }
  if (bytes.subarray(0, 5).toString() !== '%PDF-' || !bytes.subarray(-1024).includes('%%EOF')) {
    throw new Error('The résumé is not a complete PDF. Refusing to publish a broken download.');
  }
  await writeFile(destination, bytes);
}
