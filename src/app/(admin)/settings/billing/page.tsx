import { getSettings } from "@/lib/settings";
import { BillingForm } from "@/components/settings/billing-form";

export default async function BillingSettingsPage() {
  const settings = await getSettings();
  return <BillingForm initial={settings} />;
}