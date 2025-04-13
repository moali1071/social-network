import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner, UserAvatar } from "@/components/common";
import { useAuth } from "@/contexts/AuthContext";
import { useCallback, useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useFetchFollowers } from "@/api/endpoints/users/follows";
import { useInView } from "react-intersection-observer";

interface PostPrivacyDropdownMenuProps {
  privacy: "Public" | "Semi Private" | "Private";
  selectedFollowers: number[];
  onPrivacyChange: (privacy: "Public" | "Semi Private" | "Private") => void;
  onSelectedFollowersChange: (selectedFollowers: number[]) => void;
}

export const PostPrivacyDropdownMenu = (
  props: PostPrivacyDropdownMenuProps,
) => {
  const {
    privacy,
    onPrivacyChange,
    onSelectedFollowersChange,
    selectedFollowers,
  } = props;

  const { user } = useAuth();

  const { ref, inView } = useInView();

  const [open, setOpen] = useState(false);
  const [openFollowers, setOpenFollowers] = useState(false);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebouncedCallback((q) => {
    setSearch(q);
  }, 1000);

  const {
    data: followersData,
    isLoading: followersIsLoading,
    isSuccess,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useFetchFollowers({
    id: user?.id || 0,
    limit: 10,
    offset: 0,
    search,
  });

  const buttonContent = (() => {
    const icon = {
      Public: "fa-earth-americas",
      "Semi Private": "fa-user-check",
      Private: "fa-user-friends",
    };

    const text = {
      Public: "Everyone",
      "Semi Private": "Accounts that follow you",
      Private: "Only accounts you choose",
    };

    return (
      <>
        <i className={`fa-regular ${icon[privacy]} fa-lg`}></i>
        <span>{text[privacy]}</span>
      </>
    );
  })();

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, hasNextPage]);

  useEffect(() => {
    refetch();
  }, [search]);

  const handleSelectedFollowersChange = useCallback(
    (updatedFollowers: number[]) => {
      onSelectedFollowersChange(updatedFollowers);
    },
    [onSelectedFollowersChange],
  );

  useEffect(() => {
    if (selectedFollowers.length === 0 && privacy === "Private") {
      onPrivacyChange("Public");
    }
  }, [selectedFollowers, privacy, onPrivacyChange]);

  const handleFollowerCheckboxChange = (followerId: number) => {
    const updatedFollowers = selectedFollowers.includes(followerId)
      ? selectedFollowers.filter((id) => id !== followerId)
      : [...selectedFollowers, followerId];

    handleSelectedFollowersChange(updatedFollowers);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button className="focus-visible:ring-0" variant="ghost">
          {buttonContent}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-96">
        <DropdownMenuLabel className="flex flex-col p-[10px]">
          <span>Who can see?</span>
          <span className="text-gray-500 text-sm">
            Choose who can see this post.
          </span>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem
          checkBoxClassName="right-2"
          checked={privacy === "Public"}
          className="pl-2 p-[15px]"
          onCheckedChange={() => {
            onPrivacyChange("Public");
            handleSelectedFollowersChange([]);
          }}
        >
          <div className="flex flex-row items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-500 rounded-full">
              <i className="fa-regular fa-earth-americas fa-xl"></i>
            </div>
            <span className="text-lg">Everyone</span>
          </div>
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checkBoxClassName="right-2"
          checked={privacy === "Semi Private"}
          className="pl-2 p-[15px]"
          onCheckedChange={() => {
            onPrivacyChange("Semi Private");
            handleSelectedFollowersChange([]);
          }}
        >
          <div className="flex flex-row items-center gap-2">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-500 rounded-full">
              <i className="fa-solid fa-user-check"></i>
            </div>
            <span className="text-lg">Accounts that follow you</span>
          </div>
        </DropdownMenuCheckboxItem>

        <DropdownMenuGroup>
          <DropdownMenuSub
            open={openFollowers}
            onOpenChange={(open) => {
              if (!open) setSearch("");
              setOpenFollowers(open);
            }}
          >
            <DropdownMenuSubTrigger className="pl-2 p-[15px]">
              <div className="flex flex-row items-center gap-2">
                <div className="flex items-center justify-center w-10 h-10 bg-blue-500 rounded-full">
                  <i className="fa-solid fa-user-friends fa-xl"></i>
                </div>
                <span className="text-lg">Only followers you choose</span>
              </div>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className="w-80 py-3">
                <div className="px-2 pb-2">
                  <Input
                    className="w-full"
                    defaultValue={search}
                    placeholder="Search followers"
                    onChange={(e) => debouncedSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>

                <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto">
                  {!followersIsLoading &&
                  followersData?.pages.flatMap((page) => page.followers)
                    .length === 0 ? (
                    <div className="flex items-center justify-center gap-2 p-2">
                      <span className="text-gray-500">No followers</span>
                    </div>
                  ) : followersIsLoading ? (
                    <>
                      {[...Array(10)].map((_, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Skeleton className="w-10 h-10 rounded-full" />
                          <Skeleton className="h-5 flex-1 max-w-[200px]" />
                        </div>
                      ))}
                    </>
                  ) : (
                    isSuccess &&
                    followersData?.pages
                      .flatMap((page) => page.followers)
                      .map((follower, index) => (
                        <DropdownMenuCheckboxItem
                          key={follower.id}
                          ref={
                            index ===
                            (followersData.pages.flatMap(
                              (page) => page.followers,
                            ).length || 0) -
                              5
                              ? ref
                              : null
                          }
                          checkBoxClassName="right-2"
                          checked={selectedFollowers.includes(follower.id)}
                          className="p-0 px-2 py-2"
                          onCheckedChange={() => {
                            if (privacy !== "Private") {
                              onPrivacyChange("Private");
                            }

                            handleFollowerCheckboxChange(follower.id);
                          }}
                          onSelect={(e) => e.preventDefault()}
                        >
                          <div className="flex items-center gap-4">
                            <UserAvatar
                              containerClassname="w-10 h-10 mx-0 my-0"
                              fallback={follower.name}
                              src={follower.profilePicture}
                            />
                            <span>{follower.name}</span>
                          </div>
                        </DropdownMenuCheckboxItem>
                      ))
                  )}

                  {isFetchingNextPage && (
                    <Spinner className="flex-1" size="small" />
                  )}
                </div>

                <div className="pt-0 pb-2">
                  <DropdownMenuSeparator />
                </div>

                <div className="px-2">
                  <Button
                    variant="default"
                    onClick={() => {
                      setOpenFollowers(false);
                      setSearch("");
                      setOpen(false);
                    }}
                  >
                    <i className="fa-solid fa-check"></i>
                    Done
                  </Button>
                </div>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
