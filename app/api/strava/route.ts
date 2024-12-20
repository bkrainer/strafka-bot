export const dynamic = 'force-dynamic'; // static by default, unless reading the request
 
export function GET() {
  return new Response(`test`);
}