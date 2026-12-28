import { answerPalette } from "@/lib/api";

/** Cloudflare Pages runs this for each request to /api/v1/palette */
export const onRequest = ({ request }: { request: Request }) => answerPalette(request.url);
