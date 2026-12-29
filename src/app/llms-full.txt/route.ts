import { everything, markdown } from "@/lib/plain";

export const dynamic = "force-static";

export const GET = () => markdown(everything(), "text/plain");
