import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { getAuthHeaders } from "./use-auth";
import type { GenerateCampaignRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useCampaign(id: number) {
  return useQuery({
    queryKey: [api.campaigns.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.campaigns.get.path, { id });
      const res = await fetch(url, {
        headers: { ...getAuthHeaders() }
      });
      if (!res.ok) throw new Error("Failed to fetch campaign");
      return api.campaigns.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useGenerateCampaign() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: GenerateCampaignRequest) => {
      const res = await fetch(api.campaigns.generate.path, {
        method: api.campaigns.generate.method,
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders() 
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to generate campaign");
      return api.campaigns.generate.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      // Invalidate relevant queries if needed
      toast({
        title: "Campaign Generated",
        description: "AI has successfully created your marketing strategy.",
      });
      return data;
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
