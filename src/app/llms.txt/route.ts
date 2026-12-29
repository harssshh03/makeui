import { markdown, shortList } from "@/lib/plain";

export const dynamic = "force-static";

export const GET = () => markdown(shortList(), "text/plain");
