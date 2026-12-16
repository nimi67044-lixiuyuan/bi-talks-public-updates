const { contextBridge } = require("electron");
contextBridge.executeInMainWorld({
  func() {
    if (!/^https?:$/.test(location.protocol) || typeof navigator === "undefined") return;
    const prototype = Object.getPrototypeOf(navigator);
    for (const name of ["setAppBadge", "clearAppBadge"]) {
      const method = Object.getOwnPropertyDescriptor(prototype, name);
      if (method && typeof method.value === "function" && method.writable) {
        Object.defineProperty(prototype, name, { ...method, value: async () => {} });
      }
    }
  }
});
