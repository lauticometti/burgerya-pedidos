// Acceso a localStorage / sessionStorage que nunca tira error. Con el storage
// bloqueado por el navegador (cookies bloqueadas, modo privado, cupo lleno),
// leer `window.localStorage` ya lanza: acá se cae a memoria, que dura hasta
// recargar. Con el storage sano se comporta igual que el nativo.
export function safeStorage(kind = "localStorage") {
  const memory = new Map();
  return {
    getItem(key) {
      try {
        const value = window[kind].getItem(key);
        if (value !== null) return value;
      } catch {
        // bloqueado: queda lo que haya en memoria
      }
      return memory.has(key) ? memory.get(key) : null;
    },
    setItem(key, value) {
      try {
        window[kind].setItem(key, value);
        memory.delete(key);
      } catch {
        memory.set(key, String(value));
      }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        window[kind].removeItem(key);
      } catch {
        // bloqueado: nada que borrar
      }
    },
  };
}
