import React from "react";
import CloseButton from "../../components/ui/CloseButton";
import Button from "../../components/ui/Button";
import ItemExtrasModal from "../../components/ItemExtrasModal";
import RemoveIngredientsModal from "../../components/carrito/RemoveIngredientsModal";
import BurgerNotice from "../../components/burgers/BurgerNotice";
import ProductName from "../../components/ui/ProductName";
import useEscapeToClose from "../../hooks/useEscapeToClose";
import { extras, papas } from "../../data/menu";
import { resolvePublicPath } from "../../utils/assetPath";
import { getEffectiveForcedRemovals, getEffectiveNotice } from "../../utils/availability";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import { formatMoney } from "../../utils/formatMoney";
import { REGALO_BADGE, getRegaloPrice, useRegaloState } from "../../utils/regaloCampaign";
import { buildPapasMejoras } from "../../utils/papasUpgradeOptions";
import { EXTRA_MEAT_ID, getMaxExtraMeat } from "../../utils/extraMeat";
import { formatExtrasNames } from "../../utils/extrasFormatting";
import styles from "./BurgerModal.module.css";

const SIZE_ORDER = ["simple", "doble", "triple"];
const SIZE_LABEL = { simple: "Simple", doble: "Doble", triple: "Triple" };

export default function BurgerModal({ open, burger, origin, initialSize = null, tag = null, onClose, onAdd }) {
  const regalo = useRegaloState();
  const [show, setShow] = React.useState(false);

  // Consolidated customization state
  const [customizations, setCustomizations] = React.useState({
    size: null,
    removedIds: [],
    extrasIds: [],
    papasIds: [],
  });

  // Consolidated modal state
  const [modals, setModals] = React.useState({
    removeOpen: false,
    removeDraftIds: [],
    extrasOpen: false,
    extrasDraftIds: [],
    papasOpen: false,
    papasDraftIds: [],
  });

  const [wantsPapas, setWantsPapas] = React.useState(false);
  const [papasImprovements, setPapasImprovements] = React.useState([]);

  const papasMejoras = React.useMemo(
    () => buildPapasMejoras(papas),
    [],
  );
  const extrasItems = extras;
  const hasNestedModalOpen =
    modals.removeOpen || modals.extrasOpen || modals.papasOpen;

  // Reset state when modal opens
  React.useEffect(() => {
    if (!open || !burger) return;
    const first =
      initialSize && burger.prices?.[initialSize] != null
        ? initialSize
        : SIZE_ORDER.find((candidate) => burger.prices?.[candidate] != null) || null;
    const forcedIds = getEffectiveForcedRemovals(burger).map((r) => r.id);
    setWantsPapas(false);
    setPapasImprovements([]);
    setCustomizations({
      size: first,
      removedIds: forcedIds,
      extrasIds: [],
      papasIds: [],
    });
    setModals({
      removeOpen: false,
      removeDraftIds: [],
      extrasOpen: false,
      extrasDraftIds: [],
      papasOpen: false,
      papasDraftIds: [],
    });
  }, [open, burger, initialSize]);

  useEscapeToClose(open && !hasNestedModalOpen, onClose);

  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  React.useEffect(() => {
    if (!open) {
      setShow(false);
      setModals((prev) => ({
        ...prev,
        removeOpen: false,
        extrasOpen: false,
        papasOpen: false,
      }));
      return;
    }

    const raf = requestAnimationFrame(() => setShow(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Helper functions for modal state updates
  const openRemoveModal = () => {
    setModals((prev) => ({
      ...prev,
      removeOpen: true,
      removeDraftIds: customizations.removedIds,
    }));
  };

  const openExtrasModal = () => {
    setModals((prev) => ({
      ...prev,
      extrasOpen: true,
      extrasDraftIds: customizations.extrasIds,
    }));
  };

  const openPapasModal = () => {
    setModals((prev) => ({
      ...prev,
      papasOpen: true,
      papasDraftIds: customizations.papasIds,
    }));
  };

  // Tope de "Carne c/cheddar" segun el talle elegido (ver utils/extraMeat.js).
  // Si el cliente ya habia sumado mas carnes que el nuevo tope permite (ej.
  // tenia 5 en una simple y pasa a triple, tope 3), se recortan solas.
  const selectedSizeForCap = burger?.id === "titanica" ? "triple" : customizations.size;
  const maxExtraMeat = getMaxExtraMeat(selectedSizeForCap);
  React.useEffect(() => {
    setCustomizations((prev) => {
      const meatCount = prev.extrasIds.filter((id) => id === EXTRA_MEAT_ID).length;
      if (meatCount <= maxExtraMeat) return prev;
      let toRemove = meatCount - maxExtraMeat;
      const trimmed = prev.extrasIds.filter((id) => {
        if (id === EXTRA_MEAT_ID && toRemove > 0) {
          toRemove--;
          return false;
        }
        return true;
      });
      return { ...prev, extrasIds: trimmed };
    });
  }, [maxExtraMeat]);

  if (!open || !burger) return null;

  const isTitanica = burger.id === "titanica";
  const sizes = SIZE_ORDER.filter((candidate) => burger.prices?.[candidate] != null);
  const selectedSize = isTitanica ? "triple" : customizations.size;
  const selectedPrice = selectedSize
    ? getBurgerPriceInfo(burger, selectedSize)
    : null;
  const removableIngredients = burger.removableIngredients || [];
  const selectedRemovals = removableIngredients.filter((ingredient) =>
    customizations.removedIds.includes(ingredient.id),
  );
  // .map (no .filter unico) para conservar agregados repetidos, ej. varias
  // "Carne c/cheddar" — ver utils/extraMeat.js.
  const selectedExtras = customizations.extrasIds
    .map((id) => extrasItems.find((item) => item.id === id))
    .filter(Boolean);
  const selectedPapas = papasMejoras.filter((item) =>
    customizations.papasIds.includes(item.id),
  );
  const extrasQuantityCaps = { [EXTRA_MEAT_ID]: maxExtraMeat };
  const customizationCount =
    selectedRemovals.length + selectedExtras.length + selectedPapas.length;
  const originStyle = origin
    ? { "--origin-x": `${origin.x}px`, "--origin-y": `${origin.y}px` }
    : undefined;
  const burgerImg =
    origin?.imageSrc || resolvePublicPath(burger.img || "/burgers/placeholder.svg");
  const addDisabled = !selectedSize;

  function handleBackdropMouseDown(event) {
    if (hasNestedModalOpen) return;
    if (event.target !== event.currentTarget) return;
    onClose?.();
  }

  return (
    <div
      className={`${styles.backdrop} ${show ? styles.backdropShow : ""}`}
      style={originStyle}
      onMouseDown={handleBackdropMouseDown}>
      <span className={styles.burst} aria-hidden />
      <div
        className={styles.modal}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true">
        <CloseButton className={styles.closeButton} onClick={onClose} />

        <div className={styles.body}>
          <div className={styles.content}>
            <img
              className={styles.img}
              src={burgerImg}
              alt={burger.name}
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />

            {tag ? <div className={styles.tag}>{tag}</div> : null}

            <div className={styles.name}>
              <ProductName name={burger.name} />
              <span className={styles.nameSide}>
                {burger.id === "cheese_promo" ? "papas opcionales" : "con papas"}
              </span>
            </div>

            {getEffectiveNotice(burger) ? (
              <BurgerNotice notice={getEffectiveNotice(burger)} className={styles.notice} />
            ) : null}

            {!isTitanica && burger.id !== "cheese_promo" ? (
              <div className={styles.sizeRow}>
                {sizes.map((candidate) => {
                  return (
                    <button
                      key={candidate}
                      type="button"
                      className={`${styles.sizeBtn} ${
                        customizations.size === candidate ? styles.sizeBtnOn : ""
                      }`}
                      onClick={() =>
                        setCustomizations((prev) => ({
                          ...prev,
                          size: candidate,
                        }))
                      }>
                      <div className={styles.sizeTop}>{SIZE_LABEL[candidate]}</div>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {selectedPrice && regalo.showPromoPrices && selectedSize !== "triple" ? (
              <div className={styles.pricePanel}>
                <div className={styles.priceBase}>
                  {formatMoney(selectedPrice.basePrice)}
                </div>
                <div className={styles.priceValue}>
                  {formatMoney(getRegaloPrice(selectedPrice.basePrice))} · {REGALO_BADGE}
                </div>
              </div>
            ) : selectedPrice ? (
              <div className={styles.pricePanel}>
                {selectedPrice.hasDiscount ? (
                  <div className={styles.priceBase}>
                    {formatMoney(selectedPrice.basePrice)}
                  </div>
                ) : null}
                <div className={styles.priceValue}>
                  {formatMoney(selectedPrice.finalPrice)}
                </div>
              </div>
            ) : null}

            {burger.id === "cheese_promo" ? (
              <div>
                <button
                  type="button"
                  className={`${styles.papasUpsell} ${wantsPapas ? styles.papasUpsellOn : ""}`}
                  onClick={() => setWantsPapas((prev) => !prev)}>
                  {wantsPapas ? (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                      {" "}Papas sumadas +$3.000
                    </>
                  ) : "Sumar papas +$3.000"}
                </button>
                {false && wantsPapas ? (
                  <div className={styles.papasImprovementsGroup}>
                    <div className={styles.papasImprovementsLabel}>Mejorar papas:</div>
                    <div className={styles.papasImprovementsButtons}>
                      <button
                        type="button"
                        className={`${styles.improveBtn} ${
                          papasImprovements.includes("bacon")
                            ? styles.improveBtnOn
                            : ""
                        }`}
                        onClick={() => {
                          setPapasImprovements((prev) =>
                            prev.includes("bacon")
                              ? prev.filter((id) => id !== "bacon")
                              : [...prev, "bacon"]
                          );
                        }}>
                        Bacon +$1.500
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className={styles.customizer}>
              <div className={styles.customizerTitle}>Personalizala a tu gusto</div>
              <div className={styles.customizerSubtitle}>
                {burger.id === "cheese_promo"
                  ? "Viene sin papas. Podes sumarlas por $3.000, agregar extras o sacar lo que no quieras."
                  : "Sumale extras, mejora las papas o saca lo que no quieras."}
              </div>
              <div className={styles.customizerActions}>
                <Button size="sm" onClick={openExtrasModal}>
                  Agregados
                </Button>
                {false && burger.id !== "cheese_promo" ? (
                  <Button
                    size="sm"
                    onClick={openPapasModal}
                    className={styles.papasButton}>
                    Mejorar papas
                  </Button>
                ) : null}
                {removableIngredients.length ? (
                  <Button
                    size="sm"
                    onClick={openRemoveModal}
                    className={styles.removeButton}>
                    Quitar ingredientes
                  </Button>
                ) : null}
              </div>

              {customizationCount > 0 ? (
                <div className={styles.customizerSummary}>
                  {selectedExtras.length ? (
                    <div className={styles.customizerMeta}>
                      Agregados: {formatExtrasNames(selectedExtras, " + ")}
                    </div>
                  ) : null}
                  {selectedPapas.length ? (
                    <div className={styles.customizerMeta}>
                      Mejorar papas: {selectedPapas.map((item) => item.name).join(" + ")}
                    </div>
                  ) : null}
                  {selectedRemovals.length ? (
                    <div className={styles.customizerMeta}>
                      Sin {selectedRemovals.map((item) => item.label).join(" / ")}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <details className={styles.details}>
              <summary className={styles.detailsSummary}>Ver ingredientes</summary>
              <div className={styles.detailsBody}>
                {burger.desc ? <div className={styles.desc}>{burger.desc}</div> : null}
              </div>
            </details>
          </div>

          <div className={styles.footer}>
            <button
              className={`${styles.addBtn} ${isTitanica ? styles.addBtnChallenge : ""}`}
              type="button"
              disabled={addDisabled}
              onClick={() => {
                onAdd?.(burger, selectedSize, {
                  removedIngredients: selectedRemovals,
                  extras: selectedExtras,
                  papas: selectedPapas,
                }, { wantsPapas, papasImprovements });
              }}>
              {isTitanica ? "Yo me animo" : "Sumar al pedido"}
            </button>
          </div>
        </div>
      </div>

      <ItemExtrasModal
        open={modals.extrasOpen}
        title="Agregados"
        description="Suma extras a esta burger."
        items={extrasItems}
        selectedIds={modals.extrasDraftIds}
        quantityCaps={extrasQuantityCaps}
        onAdjustQuantity={(id, delta) =>
          setModals((prev) => {
            if (delta > 0) {
              const count = prev.extrasDraftIds.filter((x) => x === id).length;
              if (count >= (extrasQuantityCaps[id] ?? 0)) return prev;
              return { ...prev, extrasDraftIds: [...prev.extrasDraftIds, id] };
            }
            const idx = prev.extrasDraftIds.lastIndexOf(id);
            if (idx === -1) return prev;
            const next = [...prev.extrasDraftIds];
            next.splice(idx, 1);
            return { ...prev, extrasDraftIds: next };
          })
        }
        onToggle={(id) =>
          setModals((prev) => ({
            ...prev,
            extrasDraftIds: prev.extrasDraftIds.includes(id)
              ? prev.extrasDraftIds.filter((itemId) => itemId !== id)
              : [...prev.extrasDraftIds, id],
          }))
        }
        onClose={() =>
          setModals((prev) => ({ ...prev, extrasOpen: false }))
        }
        onApply={() => {
          setCustomizations((prev) => ({
            ...prev,
            extrasIds: modals.extrasDraftIds,
          }));
          setModals((prev) => ({ ...prev, extrasOpen: false }));
        }}
        onClear={
          customizations.extrasIds.length
            ? () => {
                setCustomizations((prev) => ({
                  ...prev,
                  extrasIds: [],
                }));
                setModals((prev) => ({
                  ...prev,
                  extrasDraftIds: [],
                  extrasOpen: false,
                }));
              }
            : undefined
        }
        clearLabel="Quitar agregados"
      />

      <ItemExtrasModal
        open={modals.papasOpen}
        title="Mejorar papas"
        items={papasMejoras}
        selectedIds={modals.papasDraftIds}
        onToggle={(id) =>
          setModals((prev) => ({
            ...prev,
            papasDraftIds: prev.papasDraftIds.includes(id) ? [] : [id],
          }))
        }
        onClose={() =>
          setModals((prev) => ({ ...prev, papasOpen: false }))
        }
        onApply={() => {
          setCustomizations((prev) => ({
            ...prev,
            papasIds: modals.papasDraftIds,
          }));
          setModals((prev) => ({ ...prev, papasOpen: false }));
        }}
        disableApply={modals.papasDraftIds.length === 0}
        applyLabel="Mejorar"
        onClear={
          customizations.papasIds.length
            ? () => {
                setCustomizations((prev) => ({
                  ...prev,
                  papasIds: [],
                }));
                setModals((prev) => ({
                  ...prev,
                  papasDraftIds: [],
                  papasOpen: false,
                }));
              }
            : undefined
        }
        clearLabel="Quitar mejoras"
      />

      <RemoveIngredientsModal
        open={modals.removeOpen}
        title={`Quitar a ${burger.name}`}
        titleName={burger.name}
        ingredients={removableIngredients}
        selectedIds={modals.removeDraftIds}
        forcedIds={getEffectiveForcedRemovals(burger).map((r) => r.id)}
        onToggle={(id) => {
          if (getEffectiveForcedRemovals(burger).some((r) => r.id === id)) return;
          setModals((prev) => ({
            ...prev,
            removeDraftIds: prev.removeDraftIds.includes(id)
              ? prev.removeDraftIds.filter((itemId) => itemId !== id)
              : [...prev.removeDraftIds, id],
          }));
        }}
        onApply={() => {
          setCustomizations((prev) => ({
            ...prev,
            removedIds: modals.removeDraftIds,
          }));
          setModals((prev) => ({ ...prev, removeOpen: false }));
        }}
        onClose={() =>
          setModals((prev) => ({ ...prev, removeOpen: false }))
        }
      />
    </div>
  );
}
