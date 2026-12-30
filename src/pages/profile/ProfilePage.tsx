import { useState } from "react";
import type { FormEvent } from "react";
import { AtSign, Calendar, Check, KeyRound, RefreshCw, Save, UserRound } from "lucide-react";
import Avatar from "../../components/ui/Avatar";
import EmptyState from "../../components/ui/EmptyState";
import FormInput from "../../components/ui/FormInput";
import PageHeader from "../../components/ui/PageHeader";
import PrimaryButton from "../../components/ui/PrimaryButton";
import SecondaryButton from "../../components/ui/SecondaryButton";
import { useAuth } from "../../context/useAuth";
import { userService } from "../../services/userService";
import { formatDate, resolveImageUrl } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/error";

export default function ProfilePage() {
  const { user, loading, refreshUser, updateUser } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profileErrors, setProfileErrors] = useState<{ username?: string; email?: string }>({});
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<{ password?: string; confirm?: string }>({});
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [syncedUserId, setSyncedUserId] = useState<string | null>(user?._id ?? null);

  if (user && user._id !== syncedUserId) {
    setSyncedUserId(user._id);
    setUsername(user.username);
    setEmail(user.email);
    setProfileErrors({});
    setProfileError(null);
    setProfileSuccess(null);
    setPasswordErrors({});
    setPasswordError(null);
    setPasswordSuccess(null);
    setNewPassword("");
    setConfirmPassword("");
  }

  async function handleProfileSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setProfileError(null);
    setProfileSuccess(null);

    const errors: { username?: string; email?: string } = {};
    if (!username.trim()) errors.username = "Username is required.";
    if (!email.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingProfile(true);
    try {
      const updated = await userService.update(user._id, {
        username: username.trim(),
        email: email.trim(),
      });
      updateUser(updated);
      setProfileSuccess("Profile updated successfully.");
    } catch (err: unknown) {
      setProfileError(getApiErrorMessage(err, "Unable to update the profile."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    setPasswordError(null);
    setPasswordSuccess(null);

    const errors: { password?: string; confirm?: string } = {};
    if (!newPassword) errors.password = "Enter a new password.";
    else if (newPassword.length < 6) errors.password = "Password must be at least 6 characters.";
    if (!confirmPassword) errors.confirm = "Confirm the new password.";
    else if (confirmPassword !== newPassword) errors.confirm = "Passwords do not match.";
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingPassword(true);
    try {
      await userService.update(user._id, { password: newPassword });
      setPasswordSuccess("Password updated successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setPasswordError(getApiErrorMessage(err, "Unable to update the password."));
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-line bg-white px-5 py-4 text-sm text-slate-500">
        Loading profile…
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <PageHeader title="Profile" description="Your personal account information." />
        <div className="rounded-lg border border-line bg-white">
          <EmptyState
            icon={<UserRound size={22} />}
            title="Profile unavailable"
            description="Your account details could not be loaded from the server."
            action={
              <SecondaryButton variant="outline" onClick={() => void refreshUser()}>
                <RefreshCw size={16} />
                Retry
              </SecondaryButton>
            }
          />
        </div>
      </div>
    );
  }

  const avatarSrc = user.profile ? resolveImageUrl(user.profile) : null;

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Profile"
        description="Manage your account details and password."
      />

      <div className="space-y-6">
        <div className="flex flex-col gap-5 rounded-lg border border-line bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <Avatar name={user.username} src={avatarSrc} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-slate-900">{user.username}</h2>
            <p className="mt-0.5 break-all text-sm text-slate-500">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} />
                Joined {formatDate(user.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <AtSign size={13} />
                ID {user._id.slice(-8)}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleProfileSubmit}
          noValidate
          className="rounded-lg border border-line bg-white p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <UserRound size={17} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Update profile</h2>
              <p className="text-xs text-slate-500">Change your username or email address</p>
            </div>
          </div>

          {profileError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {profileError}
            </div>
          )}
          {profileSuccess && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <Check size={15} />
              {profileSuccess}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="profile-username"
              label="Username"
              required
              value={username}
              error={profileErrors.username}
              onChange={(event) => setUsername(event.target.value)}
            />
            <FormInput
              id="profile-email"
              label="Email"
              type="email"
              required
              value={email}
              error={profileErrors.email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="mt-5 flex justify-end">
            <PrimaryButton type="submit" loading={savingProfile}>
              <Save size={16} />
              {savingProfile ? "Saving…" : "Save Changes"}
            </PrimaryButton>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          noValidate
          className="rounded-lg border border-line bg-white p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <KeyRound size={17} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Change password</h2>
              <p className="text-xs text-slate-500">Update the password for your account</p>
            </div>
          </div>

          {passwordError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {passwordError}
            </div>
          )}
          {passwordSuccess && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <Check size={15} />
              {passwordSuccess}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="profile-new-password"
              label="New password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              required
              value={newPassword}
              error={passwordErrors.password}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <FormInput
              id="profile-confirm-password"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat the new password"
              required
              value={confirmPassword}
              error={passwordErrors.confirm}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          <div className="mt-5 flex justify-end">
            <PrimaryButton type="submit" loading={savingPassword}>
              <KeyRound size={16} />
              {savingPassword ? "Updating…" : "Update Password"}
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}
