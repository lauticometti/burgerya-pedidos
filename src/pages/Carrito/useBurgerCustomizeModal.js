import React from "react";
import { toast } from "../../utils/toast";
import { EXTRA_MEAT_ID, getMaxExtraMeat } from "../../utils/extraMeat";

export default function useBurgerCustomizeModal({ cart, burgersById, extraItems }) {
  const [scopeItemKey, setScopeItemKey] = React.useState(null);
  const [modalItemKey, setModalItemKey] = React.useState(null);
  const [scope, setScope] = React.useState(null);

  const scopeItem = React.useMemo(
    () => cart.items.find((it) => it.key === scopeItemKey) || null,
    [cart.items, scopeItemKey],
  );

  const modalItem = React.useMemo(
    () => cart.items.find((it) => it.key === modalItemKey) || null,
    [cart.items, modalItemKey],
  );

  const burgerConfig = React.useMemo(() => {
    const burgerId = modalItem?.meta?.burgerId || scopeItem?.meta?.burgerId;
    return burgerId ? burgersById[burgerId] : null;
  }, [modalItem, scopeItem, burgersById]);

  // Tope de "Carne c/cheddar" segun el talle de la linea que se esta
  // personalizando (ver utils/extraMeat.js).
  const quantityCaps = React.useMemo(
    () => ({ [EXTRA_MEAT_ID]: getMaxExtraMeat(modalItem?.meta?.size) }),
    [modalItem],
  );

  const openCustomize = React.useCallback((item) => {
    if (item.qty > 1) {
      setScopeItemKey(item.key);
      setModalItemKey(null);
      setScope(null);
    } else {
      setScopeItemKey(null);
      setModalItemKey(item.key);
      setScope("all");
    }
  }, []);

  const chooseScope = React.useCallback((chosenScope) => {
    if (!scopeItemKey) return;
    setModalItemKey(scopeItemKey);
    setScope(chosenScope);
    setScopeItemKey(null);
  }, [scopeItemKey]);

  const cancelScopeChoice = React.useCallback(() => {
    setScopeItemKey(null);
  }, []);

  const closeModal = React.useCallback(() => {
    setModalItemKey(null);
    setScope(null);
  }, []);

  const applyChanges = React.useCallback(
    (modifiers) => {
      if (!modalItem) return;
      cart.applyBurgerLineModifiers(modalItem, scope, modifiers);
      const total = modalItem.qty;
      const size = modalItem.meta?.size;
      const what = `${modalItem.name}${size ? ` ${size}` : ""}`;
      const message =
        scope === "one" && total > 1
          ? `Cambiaste 1 de ${total} ${what}`
          : total > 1
            ? `Cambiaste las ${total} ${what}`
            : `Cambiaste tu ${what}`;
      toast.success(message, { ms: 4500 });
      closeModal();
    },
    [modalItem, scope, cart, closeModal],
  );

  return {
    scopeChoiceOpen: Boolean(scopeItem),
    scopeChoiceLabel: scopeItem?.name || "",
    chooseScope,
    cancelScopeChoice,
    modalOpen: Boolean(modalItem),
    modalItem,
    scope,
    extras: extraItems,
    removableIngredients: burgerConfig?.removableIngredients || [],
    quantityCaps,
    openCustomize,
    applyChanges,
    closeModal,
  };
}
