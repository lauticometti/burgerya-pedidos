import { bebidas, cervezas, extras } from "../../data/menu";
import useItemExtrasModal from "./useItemExtrasModal";
import useRemoveIngredientsModal from "./useRemoveIngredientsModal";
import useBebidaModal from "./useBebidaModal";
import { isComingSoon } from "../../utils/availability";

export default function useCarritoModals(cart, burgersById, papasMejoras) {
  const extrasModal = useItemExtrasModal({
    cart,
    papasMejoras,
    extraItems: extras,
  });

  const removeModal = useRemoveIngredientsModal({
    cart,
    burgersById,
  });

  // Las "próximamente" (comingSoon) no van al popup: no se pueden agregar.
  const allDrinks = [
    ...bebidas.map((b) => ({ ...b, _itemType: "bebida" })),
    ...cervezas.map((c) => ({ ...c, _itemType: "cerveza" })),
  ].filter((item) => !isComingSoon(item));

  const bebidaModal = useBebidaModal({
    cart,
    bebidaItems: allDrinks,
  });

  return {
    extrasModal,
    removeModal,
    bebidaModal,
  };
}
