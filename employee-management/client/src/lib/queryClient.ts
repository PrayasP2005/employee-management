import { QueryClient } from "@tanstack/react-query";

// Helper: Throw error if response not ok
async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `HTTP ${res.status}: ${res.statusText}`);
  }
}

// Safe baseUrl resolution
const isDev = typeof import.meta !== "undefined" && import.meta.env?.DEV;
const baseUrl = isDev ? "http://localhost:5001" : "";

// API Request wrapper
export async function apiRequest(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const response = await fetch(`${baseUrl}${url}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  await throwIfResNotOk(response);
  return response;
}

// Type-safe query function generator
type UnauthorizedBehavior = "returnNull" | "throw";

export const getQueryFn = <T>(options: {
  on401: UnauthorizedBehavior;
}): ((context: { queryKey: [string] }) => Promise<T | null>) => {
  return async ({ queryKey }) => {
    try {
      const response = await apiRequest(queryKey[0]);
      return await response.json();
    } catch (error: any) {
      if (error.message.includes("401") && options.on401 === "returnNull") {
        return null;
      }
      throw error;
    }
  };
};

// Query client instance
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
  queryFn: getQueryFn({ on401: "throw" }) as any,
      staleTime: 1000 * 60 * 5,
      retry: (failureCount, error: any) => {
        if (error?.message?.includes("401")) return false;
        return failureCount < 3;
      },
    },
  },
});
