import { createHash } from 'node:crypto';

const credentials = new Map();
const fingerprint = key => createHash('sha256').update(key).digest('hex');
export function deepLThrottle(key) {
  return key ? credentials.get(fingerprint(key))?.until || 0 : 0;
}

export function deepLServiceStatus(key) {
  return key ? credentials.get(fingerprint(key))?.serviceStatus : undefined;
}

const quotaError = () => Object.assign(new Error("DeepL 翻译额度已用完。"), {status: 456});
export function recordDeepLUsage(key, remaining) {
  if (!Number.isSafeInteger(remaining)) return;
  const state = credentials.get(fingerprint(key));
  if (!state) return;
  if (remaining <= 0) state.serviceStatus = 456;
  else if (state.serviceStatus === 456) state.serviceStatus = undefined;
}
export const draftPriority = 3000;
export function deepLDiagnostic(response) {
  const trace = response?.headers?.get('x-trace-id');
  return typeof trace === 'string' && /^[a-z0-9_.:-]{1,128}$/i.test(trace) ? trace : undefined;
}

export async function runDeepLAttempt(schedule, send, { signal, deadline, queueMs, requestMs, count }) {
  const queue = new AbortController();
  const request = new AbortController();
  const queueSignal = signal ? AbortSignal.any([signal, queue.signal]) : queue.signal;
  const requestSignal = signal ? AbortSignal.any([signal, request.signal]) : request.signal;
  const queuedAt = Date.now();
  let startedAt;
  let requestTimer;
  let status;
  let traceId;
  const queueTimer = setTimeout(() => queue.abort(), Math.max(0, Math.min(queueMs, deadline - queuedAt)));
  try {
    const response = await schedule(() => {
      clearTimeout(queueTimer);
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        queue.abort();
        throw queue.signal.reason;
      }
      startedAt = Date.now();
      requestTimer = setTimeout(() => request.abort(), Math.min(requestMs, remaining));
      return Promise.resolve(send(requestSignal)).then(async response => {
        if (!response.ok) return response;
        let value;
        try { value = await response.json(); }
        catch { throw Object.assign(new Error('DeepL 返回的译文格式无效。'), {phase:'invalid-response'}); }
        return {status:response.status, ok:true, headers:response.headers, json:async()=>value};
      });
    }, queueSignal);
    status = response.status;
    traceId = deepLDiagnostic(response);
    if (!response.ok) {
      const retry = response.headers?.get('retry-after');
      const retryAfterMs = retry == null ? 0 : Number.isFinite(Number(retry)) ? Number(retry) * 1000 : Math.max(0, Date.parse(retry) - Date.now()) || 0;
      void Promise.resolve(response.body?.cancel()).catch(() => {});
      throw Object.assign(new Error('DeepL HTTP ' + status), { status, retryAfterMs });
    }
    const value = await response.json();
    if (!Array.isArray(value.translations) || value.translations.length !== count ||
        value.translations.some(item => typeof item?.text !== 'string' || !item.text.trim())) {
      throw Object.assign(new Error('DeepL 返回的译文不完整，请重试。'), { phase: 'invalid-response' });
    }
    return value;
  } catch (error) {
    if (signal?.aborted) throw signal.reason;
    const failure = Object.assign(new Error(error.message), {
      status: error.status ?? (status >= 400 ? status : undefined),
      retryAfterMs: error.retryAfterMs,
      traceId: error.traceId ?? traceId,
      phase: queue.signal.aborted ? 'queue-timeout' : request.signal.aborted ? 'request-timeout' :
        error.phase ?? (error.status ? 'http' : startedAt === undefined ? 'queue' : 'network'),
      queueMs: (startedAt ?? Date.now()) - queuedAt,
      requestMs: startedAt === undefined ? 0 : Date.now() - startedAt,
    });
    throw failure;
  } finally {
    clearTimeout(queueTimer);
    clearTimeout(requestTimer);
  }
}

const backgroundHandoffMs = 85;
const requestIntervalMs = 1100;
const draftIntervalMs = 650;
const draftAfterOtherRequestMs = 300;

export function scheduleDeepLRequest(key, priority, run, signal, timing, kind = "translate") {
  if (signal?.aborted) return Promise.reject(signal.reason);
  const id = fingerprint(key);
  let state = credentials.get(id);
  if (!state) {
    state = { queue: [], active: { draft: false, background: false }, next: 0, nextDraft: 0, lastStarted: 0, until: 0, strikes: 0, timer: undefined };
    credentials.set(id, state);
  }
  const limited = () => {
    const retryAfterMs = Math.max(0, state.until - Date.now());
    return Object.assign(Error("DeepL 翻译请求受限，" + Math.ceil(retryAfterMs / 1000) + " 秒后重试。"), { status: 429, retryAfterMs });
  };
  if (kind === "translate" && state.serviceStatus === 456) return Promise.reject(quotaError());
  if (state.until > Date.now() && priority < draftPriority) return Promise.reject(limited());
  if (state.queue.length >= 64) return Promise.reject(Error("翻译任务较多，请稍后重试。"));

  const pump = () => {
    clearTimeout(state.timer);
    state.timer = undefined;
    const blockedByQuota = state.serviceStatus === 456;
    const coolingDown = state.until > Date.now();
    state.queue = state.queue.filter(job => {
      const error = blockedByQuota && job.kind === "translate" ? quotaError() :
        coolingDown && job.priority < draftPriority ? limited() : undefined;
      if (!error) return true;
      job.detach(); job.reject(error); return false;
    });
    if (coolingDown) {
      if (state.queue.length) state.timer = setTimeout(pump, Math.max(1, state.until - Date.now()));
      return;
    }
    state.queue.sort((a, b) => b.priority - a.priority);
    const index = state.queue.findIndex(job => !state.active[job.lane]);
    if (index < 0) return;
    const job = state.queue[index];
    const now = Date.now();
    const grace = job.priority <= 1000 ? backgroundHandoffMs - (now - job.queuedAt) : 0;
    const allowedAt = job.priority >= draftPriority
      ? Math.max(state.nextDraft, state.lastStarted + draftAfterOtherRequestMs)
      : state.next;
    const wait = Math.max(0, allowedAt - now, grace);
    if (wait) {
      state.timer = setTimeout(pump, wait);
      return;
    }
    state.queue.splice(index, 1);
    job.detach();
    if (job.signal?.aborted) {
      job.reject(job.signal.reason);
      pump();
      return;
    }
    state.active[job.lane] = true;
    state.lastStarted = now;
    state.next = now + requestIntervalMs;
    if (job.priority >= draftPriority) state.nextDraft = now + draftIntervalMs;
    if (job.timing) job.timing.queueMs = (job.timing.queueMs || 0) + now - job.queuedAt;
    void (async () => {
      try {
        const response = await job.run();
        if ([429, 529].includes(response.status)) {
          const raw = response.headers?.get("retry-after") ?? response.retryAfter;
          const retry = raw == null ? 0 : Number.isFinite(Number(raw)) ? Number(raw) * 1000 : Date.parse(raw) - Date.now();
          state.strikes = Math.min(6, state.strikes + 1);
          state.until = Math.max(state.until, Date.now() + Math.max(retry || 0, Math.min(60000, 3000 * 2 ** (state.strikes - 1))));
          job.reject(Object.assign(limited(), { traceId: deepLDiagnostic(response) }));
          void Promise.resolve(response.body?.cancel()).catch(() => {});
        } else {
          if (job.kind === "translate" && [401,403,456].includes(response.status)) state.serviceStatus = response.status;
          else if (response.ok) {
            if (state.until <= Date.now()) state.strikes = 0;
            if (state.serviceStatus !== 456 && job.kind === "translate") state.serviceStatus = undefined;
          }
          job.resolve(response);
        }
      } catch (error) {
        job.reject(error);
      } finally {
        state.active[job.lane] = false;
        if (job.timing) job.timing.remoteMs = (job.timing.remoteMs || 0) + Date.now() - now;
        pump();
      }
    })();
    pump();
  };
  return new Promise((resolve, reject) => {
    const job = { priority, run, signal, resolve, reject, timing, kind, queuedAt: Date.now(), lane: priority >= 2000 ? "draft" : "background" };
    const cancel = () => {
      const index = state.queue.indexOf(job);
      if (index < 0) return;
      state.queue.splice(index, 1);
      job.detach();
      reject(signal.reason);
      pump();
    };
    job.detach = () => signal?.removeEventListener("abort", cancel);
    signal?.addEventListener("abort", cancel, { once: true });
    state.queue.push(job);
    pump();
  });
}
