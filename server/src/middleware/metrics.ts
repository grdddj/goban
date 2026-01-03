import { Request, Response, NextFunction } from 'express';

interface RequestMetric {
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  timestamp: number;
}

interface MetricsSummary {
  totalRequests: number;
  requestsByStatus: Record<string, number>;
  requestsByMethod: Record<string, number>;
  requestsByPath: Record<string, number>;
  averageResponseTimeMs: number;
  p95ResponseTimeMs: number;
  p99ResponseTimeMs: number;
  uptime: number;
  startTime: string;
}

class MetricsCollector {
  private requests: RequestMetric[] = [];
  private readonly startTime: Date;
  private readonly maxHistorySize: number;

  constructor(maxHistorySize = 10000) {
    this.startTime = new Date();
    this.maxHistorySize = maxHistorySize;
  }

  record(metric: RequestMetric): void {
    this.requests.push(metric);

    // Keep only recent requests to prevent memory issues
    if (this.requests.length > this.maxHistorySize) {
      this.requests = this.requests.slice(-this.maxHistorySize);
    }
  }

  getSummary(): MetricsSummary {
    const now = Date.now();
    const uptime = Math.floor((now - this.startTime.getTime()) / 1000);

    const requestsByStatus: Record<string, number> = {};
    const requestsByMethod: Record<string, number> = {};
    const requestsByPath: Record<string, number> = {};
    const durations: number[] = [];

    for (const req of this.requests) {
      const statusGroup = `${Math.floor(req.statusCode / 100)}xx`;
      requestsByStatus[statusGroup] = (requestsByStatus[statusGroup] ?? 0) + 1;
      requestsByMethod[req.method] = (requestsByMethod[req.method] ?? 0) + 1;
      requestsByPath[req.path] = (requestsByPath[req.path] ?? 0) + 1;
      durations.push(req.durationMs);
    }

    durations.sort((a, b) => a - b);

    const percentile = (arr: number[], p: number): number => {
      if (arr.length === 0) return 0;
      const index = Math.ceil((p / 100) * arr.length) - 1;
      return arr[Math.max(0, index)] ?? 0;
    };

    const average =
      durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

    return {
      totalRequests: this.requests.length,
      requestsByStatus,
      requestsByMethod,
      requestsByPath,
      averageResponseTimeMs: Math.round(average * 100) / 100,
      p95ResponseTimeMs: Math.round(percentile(durations, 95) * 100) / 100,
      p99ResponseTimeMs: Math.round(percentile(durations, 99) * 100) / 100,
      uptime,
      startTime: this.startTime.toISOString(),
    };
  }

  reset(): void {
    this.requests = [];
  }
}

export const metricsCollector = new MetricsCollector();

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1_000_000;

    metricsCollector.record({
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs,
      timestamp: Date.now(),
    });
  });

  next();
}
