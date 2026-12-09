import { readFileSync, writeFileSync, renameSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function createFeedbackClient(dataRoot, safeStorage) {
  let origin;
  try {
    const config = JSON.parse(readFileSync(new URL('../feedback-channel.json', import.meta.url), 'utf8'));
    const url = new URL(config.url);
    const local = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if ((url.protocol === 'https:' || local) && !url.username && !url.password && url.href === url.origin + '/') origin = url.origin;
  } catch {}
  const identityPath = join(dataRoot, 'feedback-identity.json');
  let identity;
  if (origin) {
    try {
      const stored = JSON.parse(readFileSync(identityPath, 'utf8'));
      if (stored.origin === origin && safeStorage.isEncryptionAvailable()) {
        identity = { nickname: stored.nickname, token: safeStorage.decryptString(Buffer.from(stored.secret, 'base64')) };
      }
    } catch {}
  }
  let joining;
  const result = () => ({ configured: !!origin, channelKey: origin, nickname: identity?.nickname });
  async function request(method, path, body, signal) {
    const response = await fetch(origin + path, {
      method, redirect: 'error', signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(21000)]) : AbortSignal.timeout(21000),
      headers: { 'User-Agent': 'Bi-Talks Feedback/1.0', ...(identity ? { Authorization: 'Bearer ' + identity.token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => { throw Error('暂时无法连接反馈服务，稍后可以重试。'); });
    if (response.status === 401) {
      identity = undefined;
      rmSync(identityPath, { force: true });
      return { identityExpired: true };
    }
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw Error(typeof data?.error === 'string' ? data.error.slice(0, 180) : '反馈服务暂时不可用。');
    }
    if (path.startsWith('/v1/image?')) {
      const length = Number(response.headers.get('content-length'));
      if (response.headers.get('content-type') !== 'image/png' || !Number.isSafeInteger(length) || length < 1 || length > 2 * 1024 * 1024) throw Error('截图无法显示。');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length !== length) throw Error('截图加载不完整。');
      return { image: 'data:image/png;base64,' + bytes.toString('base64') };
    }
    return response.json();
  }
  return async function feedback(action, payload = {}) {
    try {
      if (action === 'status') return result();
      if (!origin) throw Error('反馈服务尚未配置。');
      if (action === 'join') {
        if (identity) return result();
        if (!safeStorage.isEncryptionAvailable()) throw Error('当前系统无法安全保存反馈身份。');
        if (typeof payload.nickname !== 'string' || payload.nickname.length > 48) throw Error('昵称长度无效。');
        joining ??= (async () => {
          const data = await request('POST', '/v1/identity', { nickname: payload.nickname });
          if (!/^[a-f0-9]{64}$/.test(data.token || '') || typeof data.nickname !== 'string') throw Error('服务未返回有效的反馈身份。');
          mkdirSync(dataRoot, { recursive: true });
          const tmp = identityPath + '.tmp';
          try {
            writeFileSync(tmp, JSON.stringify({ origin, nickname: data.nickname, secret: safeStorage.encryptString(data.token).toString('base64') }));
            renameSync(tmp, identityPath);
          } finally { rmSync(tmp, { force: true }); }
          identity = data;
          return result();
        })().finally(() => { joining = undefined; });
        return await joining;
      }
      if (!identity) return { identityExpired: true };
      const id = payload.id;
      switch (action) {
        case 'list': {
          const query = new URLSearchParams({chat:"2",order:"delivery"});
          if (Number.isSafeInteger(payload.readThrough) && payload.readThrough>=0) query.set('readThrough', String(payload.readThrough));
          if (typeof payload.revision === 'string' && /^[a-f0-9]{24}$/.test(payload.revision)) query.set('revision', payload.revision);
          if (Number.isSafeInteger(payload.before) && payload.before > 0) query.set('before', payload.before);
          const result = await request('GET', '/v1/messages?' + query, undefined, payload.signal);
          if (Array.isArray(result.messages)) result.messages = result.messages.map(message => ({
            ...message, hasImage: Boolean(message.hasImage), mine: Boolean(message.mine),
            recalled: Boolean(message.recalled), replyHasImage: Boolean(message.replyHasImage)
          }));
          return result;
        }
        case 'send': {
          const { text, reply, nonce, image } = payload;
          if (typeof text !== 'string' || text.length > 2000 ||
              typeof nonce !== 'string' || nonce.length !== 36 || (reply != null && !Number.isSafeInteger(reply)) ||
              (image != null && (typeof image !== 'string' || image.length > 1398126))) throw Error('消息内容有误。');
          return await request('POST', '/v1/messages', { text, category: '聊天', reply, nonce, image });
        }
        case 'image':
          if (Number.isSafeInteger(id) && id > 0) return await request('GET', '/v1/image?id=' + id);
          break;
        case 'recall':
          if (Number.isSafeInteger(id) && id > 0) return await request('POST', '/v1/recall', { id });
          break;
      }
      throw Error('操作无效。');
    } catch (error) {
      return { error: error.message };
    }
  };
}
