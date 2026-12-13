import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { POLICIES } from "@/data/policies";

const policy = POLICIES.shipping;

export const metadata: Metadata = {
  title: policy.title,
  description: policy.description,
};

export default function Page() {
  return <PolicyPage slug="shipping" />;
}
