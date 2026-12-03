import React from "react";
import { toast } from "../../utils/toast";
import { isItemUnavailable } from "../../utils/availability";
import { createBebidaItem, createCervezaItem } from "../../utils/cartItemBuilders";
import { buildBebidaQuantitiesInitial } from "./carritoUtils";

export default function useBebidaModal({ cart, bebidaItems }) {
  const [bebidaOpen, setBebidaOpen] = React.useState(false);
  const [bebidaQuantities, setBebidaQuantities] = React.useState({});

  const closeBebidaModal = React.useCallback(() => {
    setBebidaOpen(false);
    setBebidaQuantities({});
  }, []);

  const openBebidaModal = React.useCallback(() => {
    setBebidaQuantities(buildBebidaQuantitiesInitial(bebidaItems));
    setBebidaOpen(true);
  }, [bebidaItems]);

  const adjustBebidaQty = React.useCallback((id, delta) => {
    setBebidaQuantities((prev) => {
      const current = prev[id] || 0;
      const nextQty = Math.max(current + delta, 0);
      return { ...prev, [id]: nextQty };
    });
  }, []);

  const applyBebidaSelection = React.useCallback(() => {
    const selected = bebidaItems.filter(
      (item) => !isItemUnavailable(item) && (bebidaQuantities[item.id] || 0) > 0,
    );
    if (!selected.length) return;

    selected.forEach((item) => {
      const qty = bebidaQuantities[item.id] || 0;
      cart.add(
        item._itemType === "cerveza"
          ? createCervezaItem(item, qty)
          : createBebidaItem(item, qty),
      );
    });

    toast.added(
      selected.length === 1
        ? selected[0].name
        : selected.some((item) => item._itemType === "cerveza")
          ? "bebidas y cervezas"
          : "bebidas",
    );

    closeBebidaModal();
  }, [bebidaItems, bebidaQuantities, cart, closeBebidaModal]);

  return {
    bebidaOpen,
    bebidaItems,
    bebidaQuantities,
    openBebidaModal,
    closeBebidaModal,
    adjustBebidaQty,
    applyBebidaSelection,
  };
}
