"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ProfileView from "@/components/ProfileView";
import { useSession } from "@/lib/session";

// Anyone's public profile; open to anonymous visitors. Your own id goes to /profile.
export default function OtherProfile() {
  const { profileId } = useParams<{ profileId: string }>();
  const router = useRouter();
  const { user, ready } = useSession();
  const isMe = ready && user?._id === profileId;
  useEffect(() => {
    if (isMe) router.replace("/profile");
  }, [isMe, router]);
  if (isMe) return null;
  return <ProfileView key={profileId} userId={profileId} own={false} />;
}
