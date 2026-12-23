import React from "react";
import CartItemCard from "./CartItemCard";
import CartUndoBar from "./CartUndoBar";
import { canUpgradeFries } from "../../utils/friesUpgrade";

function withPromoNote(item, targetIndex, note) {
  return (item.meta?.picks || []).map((pick, pickIndex) =>
    pickIndex === targetIndex ? { ...pick, note } : pick,
  );
}

export default function CartGroupsList({
  groups,
  groupedItems,
  undoItem,
  getUndoLabel,
  onUndo,
  onSetItemNote,
  onSetRemoved,
  onSetQty,
  onRemove,
  onOpenModifyModal,
  onSetPromoPicks,
  onToggleFriesUpgrade,
  burgersById = {},
  classes,
  giveawayTargetKeys = [],
}) {
  return groups.map((group) => {
    const groupItems = groupedItems[group.key] || [];
    const hasUndo = undoItem?.groupKey === group.key;

    if (!groupItems.length && !hasUndo) return null;

    const undoIndex = hasUndo
      ? Math.min(undoItem.index ?? 0, groupItems.length)
      : -1;
    const undoLabel = hasUndo ? getUndoLabel(undoItem.item) : null;

    return (
      <div key={group.key} className={classes.group}>
        <div className={classes.groupTitle}>{group.title}</div>
        <div className={classes.groupItems}>
          {groupItems.map((item, index) => {
            const isPromo = item.meta?.type === "promo";
            // La promo de 3 dobles va cerrada: sin agregados ni cambios por burger,
            // así el precio coincide con el del sistema.
            const isPromo3 = Boolean(item.meta?.promo3);
            // Solo burgers con papas incluidas: nunca papas sueltas, extras ni dips.
            const canImprovePapas = canUpgradeFries(item);
            const canAddExtras = item.meta?.type === "burger";
            const burgerConfig = burgersById[item.meta?.burgerId] || null;

            return (
              <React.Fragment key={item.key}>
                {hasUndo && index === undoIndex ? (
                  <CartUndoBar
                    label={undoLabel}
                    onUndo={onUndo}
                    className={classes.undoBar}
                    textClassName={classes.undoText}
                    buttonClassName={classes.undoButton}
                  />
                ) : null}

                  <CartItemCard
                    item={item}
                    onChangeNote={(value) => onSetItemNote(item.key, value)}
                    onOpenModify={() => onOpenModifyModal?.(item)}
                    onDecrease={() => onSetQty(item.key, item.qty - 1)}
                    onIncrease={() => onSetQty(item.key, item.qty + 1)}
                    onRemove={() => onRemove(item, group.key, index)}
                  promoPicks={isPromo && !isPromo3 ? item.meta?.picks || [] : []}
                    onPromoNoteChange={(pickIndex, value) => {
                    onSetPromoPicks(item.key, withPromoNote(item, pickIndex, value));
                  }}
                  onPromoPickExtras={(pickIndex) =>
                    onOpenModifyModal?.(item, "extras", pickIndex)
                  }
                  onPromoPickPapas={(pickIndex) =>
                    onOpenModifyModal?.(item, "papas", pickIndex)
                  }
                  onOpenPromoPickRemove={(pickIndex) =>
                    onOpenModifyModal?.(item, null, pickIndex)
                  }
                  onToggleFriesUpgrade={() => onToggleFriesUpgrade?.(item)}
                  canImprovePapas={canImprovePapas}
                  canAddExtras={canAddExtras}
                  removableIngredients={burgerConfig?.removableIngredients || []}
                  burgersById={burgersById}
                  hasGiveawayBenefit={giveawayTargetKeys.includes(item.key)}
                />
              </React.Fragment>
            );
          })}

          {hasUndo && undoIndex === groupItems.length ? (
            <CartUndoBar
              label={undoLabel}
              onUndo={onUndo}
              className={classes.undoBar}
              textClassName={classes.undoText}
              buttonClassName={classes.undoButton}
            />
          ) : null}
        </div>
      </div>
    );
  });
}
