import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface UpcomingCategory {
  id: string;
  label: string;
  votes: number;
  voted: boolean;
}

export interface CategoriesResponse {
  city: string;
  live: string[];
  upcoming: UpcomingCategory[];
}

const KEY = ["categories"];

export function useCategories() {
  return useQuery<CategoriesResponse>({
    queryKey: KEY,
    queryFn: () => api("/api/categories"),
  });
}

export function useVoteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ id: string; voted: boolean; votes: number }>(`/api/categories/${id}/vote`, { method: "POST" }),
    // Flip the vote right away, then settle on what the server says.
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: KEY });
      const prev = qc.getQueryData<CategoriesResponse>(KEY);
      if (prev) {
        qc.setQueryData<CategoriesResponse>(KEY, {
          ...prev,
          upcoming: prev.upcoming.map((c) =>
            c.id === id ? { ...c, voted: !c.voted, votes: c.votes + (c.voted ? -1 : 1) } : c,
          ),
        });
      }
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(KEY, ctx.prev);
    },
    onSuccess: (res) => {
      qc.setQueryData<CategoriesResponse>(KEY, (cur) =>
        cur
          ? {
              ...cur,
              upcoming: cur.upcoming.map((c) =>
                c.id === res.id ? { ...c, voted: res.voted, votes: res.votes } : c,
              ),
            }
          : cur,
      );
    },
  });
}
