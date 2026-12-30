import type { ReactNode } from "react";
import { Info, Monitor, Server, Settings as SettingsIcon, UserRound } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/useAuth";
import { API_BASE_URL } from "../../services/api";

interface InfoRowProps {
  label: string;
  value: ReactNode;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex flex-col gap-1 border-b border-line py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="break-all text-sm font-semibold text-slate-900 sm:text-right">{value}</dd>
    </div>
  );
}

interface SectionCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}

function SectionCard({ icon, title, description, children }: SectionCardProps) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
          {icon}
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <dl>{children}</dl>
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Settings"
        description="Review account, appearance, and application information."
      />

      <div className="space-y-6">
        <SectionCard
          icon={<UserRound size={17} />}
          title="Account information"
          description="Details of the account you are signed in with"
        >
          <InfoRow label="Username" value={user?.username ?? "Not available"} />
          <InfoRow label="Email" value={user?.email ?? "Not available"} />
          <InfoRow label="Account ID" value={user?._id ?? "Not available"} />
          <InfoRow
            label="Member since"
            value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Not available"}
          />
        </SectionCard>

        <SectionCard
          icon={<Monitor size={17} />}
          title="Appearance"
          description="How ContentHub looks on this device"
        >
          <InfoRow label="Theme" value="Light (default)" />
          <InfoRow label="Accent color" value="Deep maroon" />
          <InfoRow label="Layout" value="Sidebar + top navbar" />
          <div className="mt-3 rounded-lg border border-line bg-side px-4 py-3 text-xs leading-relaxed text-slate-500">
            Appearance preferences are displayed only. They are not stored by the backend.
          </div>
        </SectionCard>

        <SectionCard
          icon={<Server size={17} />}
          title="Application information"
          description="Environment and build details"
        >
          <InfoRow label="Application" value="ContentHub" />
          <InfoRow label="Version" value="0.1.0" />
          <InfoRow label="Frontend" value="React + TypeScript + Vite + Tailwind CSS" />
          <InfoRow label="API base URL" value={API_BASE_URL} />
          <InfoRow label="Mode" value={import.meta.env.MODE} />
        </SectionCard>

        <div className="flex items-start gap-2.5 rounded-lg border border-line bg-white px-4 py-3.5">
          <Info size={16} className="mt-0.5 shrink-0 text-slate-400" />
          <p className="text-xs leading-relaxed text-slate-500">
            <SettingsIcon size={13} className="mr-1 inline align-[-2px]" />
            No settings are saved to the server. This page only shows information that is
            already available to the app.
          </p>
        </div>
      </div>
    </div>
  );
}
