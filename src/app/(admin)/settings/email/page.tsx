import { getSettings } from "@/lib/settings";
import { EmailForm } from "@/components/settings/email-form";

export default async function EmailSettingsPage() {
  const settings = await getSettings();
  return <EmailForm initial={settings} />;
}