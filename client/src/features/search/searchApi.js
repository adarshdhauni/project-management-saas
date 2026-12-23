import { apiSlice } from "@/redux/api/apiSlice";

const searchApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    globalSearch: builder.query({
      query: (searchQuery) => ({
        url: "/api/v1/search",
        method: "GET",
        params: {
          q: searchQuery,
        },
      }),
    }),
  }),
});

export const { useGlobalSearchQuery } = searchApi;
