import { answerClosest } from "@/lib/api";

/** Cloudflare Pages runs this for each request to /api/v1/closest. Every other address of the API is a file */
export const onRequest = ({ request }: { request: Request }) => answerClosest(request.url);
