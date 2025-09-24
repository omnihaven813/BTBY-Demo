import React, { useEffect, useState } from "react";
import { useOrderProgress } from "../hooks/useOrderProgress";
import { useLocation } from "wouter";
import { telemetryEvents } from "@/lib/telemetry";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Wifi, WifiOff } from "lucide-react";

const steps = ["queued","processing","illustrating","narrating","ready"] as const;

export default function OrderProgress({ orderId }: { orderId: string }) {
  const [, nav] = useLocation();
  const { data, loading, error: err, isConnectedViaWebSocket, connectionStatus } = useOrderProgress(orderId, {
    enableWebSocket: true,
    pollInterval: 3000,
    maxRetries: 5
  });

  const [retrying, setRetrying] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (data?.status === "ready") {
      telemetryEvents.orderReady(orderId, 0);
      nav(`/order/${orderId}/download`, { replace: true });
    } else if (data?.status === "error") {
      telemetryEvents.orderError(orderId, data.error_message || "Unknown error");
    } else if (data?.status) {
      telemetryEvents.orderStatus(orderId, data.status);
    }
  }, [data?.status, nav, orderId]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      const response = await apiRequest("POST", `/api/order/${orderId}/retry`);
      const result = await response.json();
      if (result.ok) {
        toast({ 
          title: "Retry initiated", 
          description: "Your story is being processed again" 
        });
        // Force reload to refresh the status
        window.location.reload();
      } else {
        throw new Error(result.error || "Retry failed");
      }
    } catch (error: any) {
      toast({ 
        title: "Retry failed", 
        description: error.message,
        variant: "destructive" 
      });
    } finally {
      setRetrying(false);
    }
  };

  if (loading) return <p>Loading…</p>;
  if (err) return <p className="text-red-500">Error: {err}</p>;
  if (!data) return <p>Not found.</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Building your story…</h2>
        <div className="flex items-center gap-2">
          {connectionStatus === 'websocket' ? (
            <Badge variant="outline" className="flex items-center gap-1 text-green-600 border-green-300">
              <Wifi className="w-3 h-3" />
              Live Updates
            </Badge>
          ) : (
            <Badge variant="outline" className="flex items-center gap-1 text-yellow-600 border-yellow-300">
              <WifiOff className="w-3 h-3" />
              Polling
            </Badge>
          )}
        </div>
      </div>
      <ol className="space-y-2">
        {steps.map((s) => {
          const active =
            s === (data.status as any) ||
            (s !== "ready" && steps.indexOf(s) < steps.indexOf(data.status as any));
          const isCurrent = s === data.status;
          return (
            <li
              key={s}
              className={`p-3 rounded-lg border transition-all ${
                active ? "border-green-500 bg-green-50 dark:bg-green-950" : "border-gray-300 bg-gray-50 dark:bg-gray-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <strong className="capitalize">{s}</strong>
                  {isCurrent && data.message && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {data.message}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {isCurrent && data.progress !== undefined && (
                    <Badge variant="secondary" className="text-xs">
                      {data.progress}%
                    </Badge>
                  )}
                  <span className="text-sm font-medium">
                    {isCurrent ? "In Progress" : active ? "✓ Done" : "Pending"}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {data.status === "error" && (
        <div className="space-y-3">
          <div className="text-red-600">
            We hit a snag: {data.error_message || "Unknown error"}
          </div>
          <Button 
            onClick={handleRetry} 
            disabled={retrying}
            variant="outline"
            className="flex items-center gap-2"
          >
            {retrying ? (
              <>Retrying...</>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Retry Story Generation
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}