import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

// Workers KV's free tier caps out at 1,000 write operations/day *per
// account*, and every ISR/data-cache write is a `put()` against that quota —
// a well-trafficked day is enough to blow through it, which silently breaks
// caching until the quota resets (see the longer revalidate windows and the
// getProductWithRelated rework in src/lib/sanity/queries.ts, which cut write
// volume at the source). R2 has no daily wall at this scale and is a better
// long-term home for this cache, but enabling R2 on the account requires a
// one-time manual step in the Cloudflare dashboard — swap this back to
// `@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache`
// once that's done and an R2 bucket + binding exist.
//
// memoryQueue replaces the default "dummy" queue, which threw on every
// background-revalidation attempt (silently logged, never fixed) because no
// queue was ever configured. It needs the WORKER_SELF_REFERENCE service
// binding declared in wrangler.jsonc.
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  queue: memoryQueue,
});
