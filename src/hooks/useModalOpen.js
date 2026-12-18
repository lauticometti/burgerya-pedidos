import React from "react";

// true mientras hay un popup abierto (cualquier [aria-modal="true"] en la página).
export default function useModalOpen() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const check = () => setOpen(!!document.querySelector('[aria-modal="true"]'));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return open;
}
