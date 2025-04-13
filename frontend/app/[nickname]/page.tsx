"use client";

import { ProfileHeader, ProfilePosts } from "@/components/profile";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/common";
import { use } from "react";
import { useFetchUserByNickname } from "@/api/endpoints/users";

export default function Profile({
  params,
}: {
  params: Promise<{ nickname: string }>;
}) {
  const { nickname } = use(params);

  const { data, isLoading } = useFetchUserByNickname({ nickname });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner />
      </div>
    );
  }

  if (!data && !isLoading) return <div>User not found</div>;

  const user = data?.user;

  return (
    <div className="p-6 flex flex-col gap-6 sm:px-10 md:px-20 lg:px-32 xl:px-40">
      <ProfileHeader isLoading={isLoading} user={user} />

      <Separator />

      <ProfilePosts user={user} />
    </div>
  );
}
