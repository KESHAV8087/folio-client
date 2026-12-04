"use client";
import ProfileView from "@/components/ProfileView";
import { Loading } from "@/components/ui";
import { useRequireUser } from "@/lib/session";

// Your own profile. Signed-out visitors are sent to /login first.
export default function MyProfile() {
  const { user } = useRequireUser();
  if (!user) return <Loading label="Checking your sign in…" />;
  return <ProfileView key={user._id} userId={user._id} own />;
}
