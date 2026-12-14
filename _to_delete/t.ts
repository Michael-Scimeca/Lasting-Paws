import { isSafeSegment } from "../src/lib/admin/store";
const cases = ["..", "../etc", "a/b", "a\\b", "ok-file.jpg", "..%2f..%2fetc", "order.json", "", "a\u0000b"];
for (const c of cases) console.log(JSON.stringify(c).padEnd(22), isSafeSegment(c) ? "ALLOWED" : "blocked");
