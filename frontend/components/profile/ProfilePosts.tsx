import { IUser } from "@/api/types";
import { PostCard } from "../home";
import { Skeleton } from "../ui/skeleton";
import { Spinner } from "../common";
import { useEffect } from "react";
import { useFetchPostsByUser } from "@/api/endpoints/posts/useFetchPostsByUser";
import { useInView } from "react-intersection-observer";

interface ProfilePostsProps {
  user?: IUser;
}

export const ProfilePosts = (props: ProfilePostsProps) => {
  const { user } = props;

  const { ref, inView } = useInView();

  const {
    data: postsData,
    isLoading: isLoadingPosts,
    isSuccess,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useFetchPostsByUser({ userId: user?.id || 0, limit: 10, offset: 0 });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage, hasNextPage]);

  return (
    <div className="flex flex-col gap-5 flex-grow">
      {!isLoadingPosts &&
      postsData?.pages.flatMap((page) => page.posts).length === 0 ? (
        <span className="text-gray-500">No Posts</span>
      ) : isLoadingPosts ? (
        <>
          {[...Array(5)].map((_, index) => (
            <Skeleton key={index} className="h-48" />
          ))}
        </>
      ) : (
        isSuccess &&
        postsData?.pages
          .flatMap((page) => page.posts)
          .map((post, index) => (
            <div
              key={index}
              ref={
                index ===
                (postsData.pages.flatMap((page) => page.posts).length || 0) - 5
                  ? ref
                  : null
              }
            >
              <PostCard post={post} />
            </div>
          ))
      )}

      {isFetchingNextPage && <Spinner className="w-6 h-6 mx-auto" />}
    </div>
  );
};
