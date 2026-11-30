import { getSettings } from "@/lib/settings";
import { NotificationsForm } from "@/components/settings/notifications-form";

export default async function NotificationsSettingsPage() {
  const settings = await getSettings();
  return <NotificationsForm initial={settings} />;
}