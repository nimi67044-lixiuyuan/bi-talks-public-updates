export function splitChatLiteralParts(text) {
  const candidates = [];
  function collect(pattern, accept = () => true, trimUrl = false) {
    for (const match of text.matchAll(pattern)) {
      let value = match[0];
      if (trimUrl) {
        value = value.replace(/[.,!?;:]+$/u, "");
        for (const [open, close] of [["(", ")"], ["[", "]"], ["{", "}"]]) {
          const extraClosers = value.split(close).length - value.split(open).length;
          for (let i = 0; i < extraClosers && value.endsWith(close); i++) value = value.slice(0, -1);
        }
        value = value.replace(/[.,!?;:]+$/u, "");
      }
      if (value && accept(value)) candidates.push({ start: match.index, end: match.index + value.length });
    }
  }

  // Keep encoded, international, and bracketed URL components byte-for-byte.
  collect(/(?<![A-Za-z0-9_])(?:[a-z][a-z\d+.-]*:\/\/|(?:mailto|bitcoin|bitcoincash|bchtest|bchreg|ethereum|solana|tron|litecoin|dogecoin|monero|ton|cardano|kaspa|lightning):)[^\s<>"“”‘’\x60，。！？；、：）》】]+/giu, undefined, true);
  collect(/(?<![A-Za-z0-9@])\/\/(?:[A-Za-z0-9][^\s<>"“”‘’\x60，。！？；、：）》】]*|\[[a-f\d:]+\][^\s<>"“”‘’\x60，。！？；、：）》】]*)/giu,
    (value) => /^\/\/(?:[^/?#]*[.:]|\[)/u.test(value), true);
  collect(/(?<![\w.@+-])(?:[\w.!#$%&'*+/=?^_{}|~-]+|"[^"\r\n]+")@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:xn--[a-z0-9-]{2,59}|[a-z]{2,63})(?![\w-])/giu);
  const hasSuitableTld = (host) => {
    const tld = host.split(".").at(-1);
    return !(/[a-z]/iu.test(tld) && /[^\x00-\x7f]/u.test(tld));
  };
  collect(/(?<![\w.@+-])[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]+/gu,
    (value) => /[^\x00-\x7f]/u.test(value) && hasSuitableTld(value.split("@").at(-1)));
  collect(/(?<![\w@.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:xn--[a-z0-9-]{2,59}|[a-z]{2,63})(?![\w-])(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/giu,
    undefined, true);
  collect(/(?<![\p{L}\p{N}@.-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}][\p{L}\p{N}-]{1,62}(?![\p{L}\p{N}-])(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/gu,
    (value) => {
      const host = value.split(/[:/?#]/u, 1)[0];
      return /[^\x00-\x7f]/u.test(host) && hasSuitableTld(host);
    }, true);
  collect(/(?<![\w.@])(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/gu,
    (value) => /[:/?#]/u.test(value) && value.split(/[:/?#]/u, 1)[0].split(".").every((octet) => Number(octet) <= 255), true);
  collect(/\[[a-f\d:]+\](?::\d{1,5})?(?:[/?#][^\s<>"“”‘’\x60，。！？；、：）》】]*)?/giu,
    (value) => value.slice(0, value.indexOf("]")).includes(":"), true);
  collect(/(?<![\w-])(?:-1|0):[0-9a-f]{64}(?![\w-])/giu);

  function isWalletAddress(value) {
    if (/^0x(?:[0-9a-f]{40}|[0-9a-f]{64})$/iu.test(value)) return true;
    if (/^(?:bc|tb|bcrt|ltc|tltc|addr(?:_test)?|stake(?:_test)?|cosmos|osmo|juno|inj|terra|celestia|sei|neutron|bnb|noble|dydx|xion|kaspa)1[023456789acdefghjklmnpqrstuvwxyz]{11,112}$/iu.test(value)) return true;
    if (/^[qp][023456789acdefghjklmnpqrstuvwxyz]{41}$/iu.test(value)) return true;
    if (/^(?:[GE][A-Z2-7]{55}|M[A-Z2-7]{68}|[EUk0]Q[A-Za-z0-9_-]{46})$/u.test(value)) return true;
    if (/^(?:nano|xrb)_[13][13456789abcdefghijkmnopqrstuwxyz]{59}$/u.test(value)) return true;
    const base58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    if (!/^[1-9A-HJ-NP-Za-km-z]+$/u.test(value)) return false;
    if (/^(?:[123mnLMDA][1-9A-HJ-NP-Za-km-z]{25,34}|r[1-9A-HJ-NP-Za-km-z]{24,34}|T[1-9A-HJ-NP-Za-km-z]{33}|[48][1-9A-HJ-NP-Za-km-z]{94}(?:[1-9A-HJ-NP-Za-km-z]{11})?|(?:tz[1-4]|KT1)[1-9A-HJ-NP-Za-km-z]{33})$/u.test(value)) return true;
    if (value.length < 32 || value.length > 44) return false;
    let decoded = 0n;
    for (const letter of value) decoded = decoded * 58n + BigInt(base58.indexOf(letter));
    const leadingZeroBytes = value.match(/^1*/u)[0].length;
    return leadingZeroBytes + (decoded === 0n ? 0 : Math.ceil(decoded.toString(16).length / 2)) === 32;
  }
  collect(/(?<![A-Za-z\d_])[A-Za-z\d][A-Za-z\d_-]{22,119}(?![A-Za-z\d_-])/gu, isWalletAddress);
  collect(/(?<![A-Za-z\d_])[A-Za-z\d]{23,120}(?![A-Za-z\d_])/gu, isWalletAddress);

  // Keep currency and explicitly labelled identifiers exact in chat and drafts.
  collect(/(?<![\p{L}\p{N}])(?:USD|EUR|GBP|CNY|HKD|JPY|USDT|[$€£¥￥])\s*\d(?:[\d.,]*\d)?|(?<![\p{L}\p{N}])\d(?:[\d.,]*\d)?\s*(?:USD|EUR|GBP|CNY|HKD|JPY|USDT)(?![\p{L}\p{N}])/giu);
  collect(/(?<!\w)(?:ID|REF|SKU)[-:#]\s*[a-z\d]+(?:[-_]?[a-z\d]+)*(?!\w)/giu, value => /\d/u.test(value));

  candidates.sort((left, right) => left.start - right.start || right.end - left.end);
  const parts = [];
  let offset = 0;
  for (const { start, end } of candidates) {
    if (start < offset) continue;
    if (start > offset) parts.push({ text: text.slice(offset, start), literal: false });
    parts.push({ text: text.slice(start, end), literal: true });
    offset = end;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset), literal: false });
  return parts;
}

export function protectedBubblePlan(text) {
  const runs = splitChatLiteralParts(text);
  if (!runs.some((run) => run.literal)) return null;
  const inputs = [];
  const chunks = [];
  for (const run of runs) {
    if (run.literal || !/\p{L}/u.test(run.text)) {
      chunks.push(run.text);
      continue;
    }
    const [, before, phrase, after] = run.text.match(/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u);
    chunks.push(before, inputs.length, after);
    inputs.push(phrase);
  }
  return { chunks, inputs };
}

export function restoreProtectedBubble(plan, translations) {
  return plan.chunks.map((chunk) => typeof chunk === "number" ? translations[chunk].trim() : chunk).join("");
}

