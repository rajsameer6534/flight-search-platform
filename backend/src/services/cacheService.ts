import { LRUCache } from 'lru-cache';
import Redis from 'ioredis';
import { config } from '../config';

export interface CacheMetrics {
  l1Hits: number;
  l2Hits: number;
  misses: number;
  totalRequests: number;
  hitRatio: number;
  l1ItemCount: number;
  redisConnected: boolean;
  redisProvider?: string;
}

class CacheService {
  private l1Cache: LRUCache<string, any>;
  private redisClient: Redis | null = null;
  private redisConnected: boolean = false;
  private isUpstashRest: boolean = false;
  private l1Hits = 0;
  private l2Hits = 0;
  private misses = 0;

  constructor() {
    // L1 in-memory cache: max 1000 items, default TTL 5 minutes
    this.l1Cache = new LRUCache({
      max: 1000,
      ttl: config.cacheTtlSeconds * 1000,
    });

    // 1. Check Upstash REST configuration
    if (config.upstashRedisRestUrl && config.upstashRedisRestToken) {
      this.isUpstashRest = true;
      this.redisConnected = true;
      console.log('[CacheService] Connected to Upstash Cloud Redis (REST)');
    } else if (config.enableRedis) {
      // 2. Fallback to standard Redis TCP
      try {
        this.redisClient = new Redis(config.redisUrl, {
          lazyConnect: true,
          retryStrategy: (times) => {
            if (times > 3) return null;
            return Math.min(times * 100, 1000);
          },
          connectTimeout: 2000,
          maxRetriesPerRequest: 1,
        });

        this.redisClient.on('connect', () => {
          this.redisConnected = true;
          console.log('[CacheService] Connected to L2 Redis cache');
        });

        this.redisClient.on('error', () => {
          this.redisConnected = false;
        });

        this.redisClient.connect().catch(() => {
          this.redisConnected = false;
        });
      } catch (err) {
        this.redisConnected = false;
      }
    }
  }

  public async get<T>(key: string): Promise<{ data: T | null; layer: 'L1' | 'L2' | 'None' }> {
    // 1. Check L1 Memory Cache
    const l1Result = this.l1Cache.get(key) as T | undefined;
    if (l1Result !== undefined) {
      this.l1Hits++;
      return { data: l1Result, layer: 'L1' };
    }

    // 2. Check L2 Upstash REST Cache
    if (this.isUpstashRest && config.upstashRedisRestUrl && config.upstashRedisRestToken) {
      try {
        const encKey = encodeURIComponent(key);
        const res = await fetch(`${config.upstashRedisRestUrl}/get/${encKey}`, {
          headers: { Authorization: `Bearer ${config.upstashRedisRestToken}` },
        });

        if (res.ok) {
          const json = await res.json();
          if (json.result) {
            this.l2Hits++;
            const parsed = (typeof json.result === 'string' ? JSON.parse(json.result) : json.result) as T;
            this.l1Cache.set(key, parsed);
            return { data: parsed, layer: 'L2' };
          }
        }
      } catch (e) {
        // Silently continue on L2 fetch failure
      }
    }

    // 3. Check L2 Standard Redis Cache
    if (this.redisConnected && this.redisClient) {
      try {
        const l2Raw = await this.redisClient.get(key);
        if (l2Raw) {
          this.l2Hits++;
          const parsed = JSON.parse(l2Raw) as T;
          this.l1Cache.set(key, parsed);
          return { data: parsed, layer: 'L2' };
        }
      } catch (e) {
        // Continue on redis error
      }
    }

    this.misses++;
    return { data: null, layer: 'None' };
  }

  public async set<T>(key: string, value: T, ttlSeconds: number = config.cacheTtlSeconds): Promise<void> {
    // Set L1
    this.l1Cache.set(key, value, { ttl: ttlSeconds * 1000 });

    // Set L2 Upstash REST
    if (this.isUpstashRest && config.upstashRedisRestUrl && config.upstashRedisRestToken) {
      try {
        const encKey = encodeURIComponent(key);
        await fetch(`${config.upstashRedisRestUrl}/set/${encKey}?ex=${ttlSeconds}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.upstashRedisRestToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(value),
        });
      } catch (e) {
        // Silently handle
      }
    }

    // Set L2 Standard Redis
    if (this.redisConnected && this.redisClient) {
      try {
        await this.redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      } catch (e) {
        // Silently handle redis set failure
      }
    }
  }

  public async del(key: string): Promise<void> {
    this.l1Cache.delete(key);
    if (this.isUpstashRest && config.upstashRedisRestUrl && config.upstashRedisRestToken) {
      try {
        const encKey = encodeURIComponent(key);
        await fetch(`${config.upstashRedisRestUrl}/del/${encKey}`, {
          headers: { Authorization: `Bearer ${config.upstashRedisRestToken}` },
        });
      } catch (e) {}
    }
    if (this.redisConnected && this.redisClient) {
      try {
        await this.redisClient.del(key);
      } catch (e) {}
    }
  }

  public async flush(): Promise<void> {
    this.l1Cache.clear();
    if (this.isUpstashRest && config.upstashRedisRestUrl && config.upstashRedisRestToken) {
      try {
        await fetch(`${config.upstashRedisRestUrl}/flushdb`, {
          headers: { Authorization: `Bearer ${config.upstashRedisRestToken}` },
        });
      } catch (e) {}
    }
    if (this.redisConnected && this.redisClient) {
      try {
        await this.redisClient.flushdb();
      } catch (e) {}
    }
  }

  public getMetrics(): CacheMetrics {
    const totalRequests = this.l1Hits + this.l2Hits + this.misses;
    const totalHits = this.l1Hits + this.l2Hits;
    const hitRatio = totalRequests > 0 ? totalHits / totalRequests : 0;

    return {
      l1Hits: this.l1Hits,
      l2Hits: this.l2Hits,
      misses: this.misses,
      totalRequests,
      hitRatio: Number(hitRatio.toFixed(4)),
      l1ItemCount: this.l1Cache.size,
      redisConnected: this.redisConnected,
      redisProvider: this.isUpstashRest ? 'Upstash Cloud Redis (REST)' : this.redisClient ? 'Local / TCP Redis' : 'None',
    };
  }
}

export const cacheService = new CacheService();
