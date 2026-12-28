import { answerClosest } from "@/lib/api";

/** Cloudflare Pages runs this for each request to /api/v1/closest */
export const onRequest = ({ request }: { request: Request }) => answerClosest(request.url);
