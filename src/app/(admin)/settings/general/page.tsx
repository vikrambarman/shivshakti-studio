import { getSettings } from "@/lib/settings";
import { GeneralForm } from "@/components/settings/general-form";

export default async function GeneralSettingsPage() {
  const settings = await getSettings();
  return <GeneralForm initial={settings} />;
}