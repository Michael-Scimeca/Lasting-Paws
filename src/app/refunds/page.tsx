import { PolicyPage, policyMetadata } from "@/components/PolicyPage";

export const generateMetadata = () => policyMetadata("refunds");

export default function Page() {
  return <PolicyPage slug="refunds" />;
}
