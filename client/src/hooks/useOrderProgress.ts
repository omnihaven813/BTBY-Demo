import { useEffect, useRef, useState } from "react";

type OrderData = {
  status: "queued"|"processing"|"illustrating"|"narrating"|"ready"|"error";
  storyJson?: any;
  illustrations?: string[];
  audioUrl?: string;
  pdfUrl?: string;
  error_message?: string;
  progress?: number;
  message?: string;
};

type UseOrderProgressOptions = {
  enableWebSocket?: boolean;
  pollInterval?: number;
  maxRetries?: number;
};

export function useOrderProgress(
  orderId: string, 
  options: UseOrderProgressOptions = {}
) {
  const {
    enableWebSocket = true,
    pollInterval = 3000,
    maxRetries = 5
  } = options;

  const [data, setData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnectedViaWebSocket, setIsConnectedViaWebSocket] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const pollingTimerRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);

  // WebSocket connection
  useEffect(() => {
    if (!enableWebSocket || !orderId) return;

    let reconnectTimeout: number | null = null;

    const connectWebSocket = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws/progress`;
        
        console.log('📡 Connecting to WebSocket:', wsUrl);
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log('📡 WebSocket connected, subscribing to order:', orderId);
          setIsConnectedViaWebSocket(true);
          setError(null);
          retryCountRef.current = 0;
          
          // Subscribe to order updates
          ws.send(JSON.stringify({
            type: 'subscribe',
            orderId: orderId
          }));
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            console.log('📡 WebSocket message:', message);
            
            if (message.type === 'orderUpdate' && message.orderId === orderId) {
              setData(prevData => ({
                ...prevData,
                status: message.status,
                progress: message.progress,
                message: message.message,
                ...message.data
              }));
              setLoading(false);
              
              // Stop polling once order is complete
              if (message.status === 'ready' || message.status === 'error') {
                if (pollingTimerRef.current) {
                  window.clearInterval(pollingTimerRef.current);
                  pollingTimerRef.current = null;
                }
              }
            }
          } catch (err) {
            console.error('📡 Error parsing WebSocket message:', err);
          }
        };

        ws.onclose = (event) => {
          console.log('📡 WebSocket disconnected:', event.code, event.reason);
          setIsConnectedViaWebSocket(false);
          wsRef.current = null;
          
          // Attempt to reconnect if not at max retries
          if (retryCountRef.current < maxRetries) {
            retryCountRef.current++;
            reconnectTimeout = window.setTimeout(() => {
              console.log(`📡 Attempting WebSocket reconnect (${retryCountRef.current}/${maxRetries})`);
              connectWebSocket();
            }, Math.pow(2, retryCountRef.current) * 1000); // Exponential backoff
          } else {
            console.log('📡 Max WebSocket reconnection attempts reached, falling back to polling');
          }
        };

        ws.onerror = (error) => {
          console.error('📡 WebSocket error:', error);
        };
      } catch (err) {
        console.error('📡 Failed to create WebSocket connection:', err);
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeout) {
        window.clearTimeout(reconnectTimeout);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setIsConnectedViaWebSocket(false);
    };
  }, [orderId, enableWebSocket, maxRetries]);

  // Polling fallback
  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        console.log('📊 Polling order status:', orderId);
        const res = await fetch(`/api/order/${orderId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        
        if (!cancelled) {
          setData(json);
          setError(null);
          setLoading(false);
          
          if (json.status === "ready" || json.status === "error") {
            if (pollingTimerRef.current) {
              window.clearInterval(pollingTimerRef.current);
              pollingTimerRef.current = null;
            }
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error('📊 Polling error:', err);
          setError(err.message);
          setLoading(false);
        }
      }
    };

    // Always do initial poll
    poll();

    // Continue polling if WebSocket is not connected or disabled
    if (!isConnectedViaWebSocket) {
      console.log('📊 Starting polling (WebSocket not available)');
      pollingTimerRef.current = window.setInterval(poll, pollInterval) as any;
    }

    return () => {
      cancelled = true;
      if (pollingTimerRef.current) {
        window.clearInterval(pollingTimerRef.current);
        pollingTimerRef.current = null;
      }
    };
  }, [orderId, pollInterval, isConnectedViaWebSocket]);

  return { 
    data, 
    loading, 
    error,
    isConnectedViaWebSocket,
    connectionStatus: isConnectedViaWebSocket ? 'websocket' : 'polling'
  };
}