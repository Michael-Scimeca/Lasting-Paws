import { PolicyPage, policyMetadata } from "@/components/PolicyPage";

export const generateMetadata = () => policyMetadata("shipping");

export default function Page() {
  return <PolicyPage slug="shipping" />;
}
