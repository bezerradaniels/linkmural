"use client";

import { createContext, useContext } from "react";

/**
 * Company search shared by the top bar and the companies list. It lives in
 * memory and never in the URL: people search customers by e-mail.
 */
export const AdminSearchContext = createContext<{
  query: string;
  setQuery: (query: string) => void;
}>({ query: "", setQuery: () => {} });

export function useAdminSearch() {
  return useContext(AdminSearchContext);
}
