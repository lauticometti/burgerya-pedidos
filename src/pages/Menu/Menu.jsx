import React from "react";
import ComingSoonDrinks from "./ComingSoonDrinks";
import { createBebidaItem, createCervezaItem } from "../../utils/cartItemBuilders";
import { burgers, papas as papasData, bebidas, dips, cervezas } from "../../data/menu";
import ClosedInlineNotice from "../../components/alerts/ClosedInlineNotice";
import ArgentinaNamesNotice from "../../components/alerts/ArgentinaNamesNotice";
import BrandLogo from "../../components/brand/BrandLogo";
import Page from "../../components/layout/Page";
import { getOpeningCopy } from "../../constants/openingCopy";
import { useCart } from "../../store/useCart";
import { resolvePublicPath, burgerThumbSrcSet } from "../../utils/assetPath";
import {
  getEffectiveNotice,
  getUnavailableReason,
  isItemUnavailable,
  isComingSoon,
} from "../../utils/availability";
import { getBurgerPriceInfo } from "../../utils/burgerPricing";
import {
  CUADRUPLE_SIZE,
  getBurgerSizeUnavailableReason,
  isBurgerSizeUnavailable,
} from "../../utils/burgerSizes";
import { formatMoney } from "../../utils/formatMoney";
import { indexById } from "../../utils/indexing";
import {
  useStoreStatus,
  getPricingDateForWhen,
  FLASH_15_OFFER_ID,
} from "../../utils/storeClosedMode";
import { toast } from "../../utils/toast";
import { createDipItem } from "../../utils/cartItemBuilders";
import ComboPremiumBanner from "./ComboPremiumBanner";
import Combo3Banner from "./Combo3Banner";
import { isCombo3Day } from "../../utils/combo3Promo";
import ComboCompletoBanner, { isComboCompletoActive } from "./ComboCompletoBanner";
import DomingoCrazyBanner from "./DomingoCrazyBanner";
import { addDomingoCrazyBurger } from "./domingoCrazyOrder";
import TriplePromoBanner from "./TriplePromoBanner";
import { addTriplePromoBurger } from "./triplePromoOrder";
import { isTriplePromoActive, TRIPLE_PROMO_BURGER_ID } from "../../utils/triplePromo";
import {
  isDomingoCrazyDay,
  DOMINGO_CRAZY_BURGER_ID,
  DOMINGO_CRAZY_SOLD_OUT,
} from "../../utils/domingoCrazy";
import { useListingPageActions } from "../../hooks/useListingPageActions";
import { useScrollProgress } from "../../hooks/useScrollProgress";
import { useCarouselControls } from "../../hooks/useCarouselControls";
import { TOAST_KEYS } from "../../constants/toastKeys";
import ScrollBar from "../../components/ui/ScrollBar";
import ProductName from "../../components/ui/ProductName";
import BurgerDelDia from "../Burgers/BurgerDelDia";
import BurgerModal from "../Burgers/BurgerModal";
import CombosSection from "../Combos/CombosSection";
import BurgerNotice from "../../components/burgers/BurgerNotice";
import PapasOptionModal from "../../components/papas/PapasOptionModal";
import CokePromoModal from "../../components/carrito/CokePromoModal";
import useCokePromoModal from "../Carrito/useCokePromoModal";
import SectionNav from "./SectionNav";
import InfoBlock from "../../components/info/InfoBlock";
import NavidadLights from "../../components/navidad/NavidadLights";
import NavidadRibbon from "../../components/navidad/NavidadRibbon";
import NavidadBanner from "../../components/navidad/NavidadBanner";
import { MATCH_DAY_CAMPAIGN } from "../../utils/dailyFeaturePromo";
import { isCokePromoAvailable, canOfferCokePromo, isCokePromoEligibleSize } from "../../utils/cokePromo";
import CokeGiftFeature from "../../components/promos/CokeGiftFeature";
import RegaloBanner from "../../components/promos/RegaloBanner";
import Flash15Banner from "../../components/promos/Flash15Banner";
import PromoSoldOutBanner from "../../components/promos/PromoSoldOutBanner";
import {
  REGALO_BADGE,
  REGALO_RECAP_SUBTITLE,
  REGALO_RECAP_TITLE,
  getRegaloPrice,
  isRegaloRecapActive,
  useRegaloState,
  useWhenSelection,
} from "../../utils/regaloCampaign";
import styles from "./Menu.module.css";


// TEMP ARGENTINA MATCH DAY: chip temático por sección. Quitar (o MATCH_DAY_CAMPAIGN=false) para revertir.
function MatchDayBadge({ children }) {
  if (!MATCH_DAY_CAMPAIGN) return null;
  return <span className={styles.matchDayBadge}>{children}</span>;
}

import {
  buildBurgerAddedToastText,
  buildBurgerCartItem,
  notifyUnavailableBurger,
  scrollToBurgerCard,
} from "../Burgers/burgersUtils";
import {
  buildPapasBase,
  buildPapasCartItem,
  buildPapasOptionsBySize,
  indexPapasById,
} from "../Papas/papasUtils";

function ChevronBtn({ dir, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.arrowBtn} ${dir === "left" ? styles.arrowLeft : styles.arrowRight}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={dir === "left" ? "Anterior" : "Siguiente"}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        {dir === "left"
          ? <polyline points="8,1 3,6 8,11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          : <polyline points="4,1 9,6 4,11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
    </button>
  );
}

const BURGER_ROWS = [
  { id: "cheese", emphasis: "top", badge: "TOP" },
  { id: "bacon", emphasis: "top", badge: "TOP" },
  { id: "lautiboom", emphasis: "mid" },
  { id: "american", emphasis: "mid" },
  { id: "bbqueen", emphasis: "deluxe" },
  { id: "smoklahoma", emphasis: "deluxe" },
];

export default function Menu() {
  const cart = useCart();
  const {
    dailyFeatureBurgerId,
    dailyFeatureWeekdayLabel,
    dailyFeatureEyebrow,
    dateKey: storeDateKey,
    minutes: storeMinutes,
    isCokeGiftActive,
    isFlash15Active,
    isFlash15SoldOut,
    bannerState,
  } = useStoreStatus();
  const storeParts = { dateKey: storeDateKey, minutes: storeMinutes };
  const triplePromoOn = isTriplePromoActive(storeParts);
  const openingCopy = getOpeningCopy({
    isClosed: bannerState?.type === "closed",
    minutes: storeMinutes,
  });
  const { canAddItem, showUnavailableError } = useListingPageActions();
  const cokePromo = useCokePromoModal();
  // Re-render por minuto via useStoreStatus: a las 21 la promo se apaga sola.
  const cokeGiftOn = isCokeGiftActive && isCokePromoAvailable();
  const regalo = useRegaloState();
  const showRegaloPrices = regalo.showPromoPrices;
  // "Más tarde" para un horario después de las 21 no debe mostrar/cobrar el
  // precio del flash 15% (ver getPricingDateForWhen).
  const { whenMode, whenSlot } = useWhenSelection();
  const flash15PricingDate = getPricingDateForWhen({ whenMode, whenSlot });

  // Burger modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [activeBurger, setActiveBurger] = React.useState(null);
  const [modalOrigin, setModalOrigin] = React.useState(null);
  const [modalSkipScroll, setModalSkipScroll] = React.useState(false);

  // Papas modal state
  const [papasModalOpen, setPapasModalOpen] = React.useState(false);
  const [activeSize, setActiveSize] = React.useState(null);
  const [selectedOptionId, setSelectedOptionId] = React.useState("solas");

  // Section nav active tracking
  const [activeSection, setActiveSection] = React.useState("burgers");
  const stickyTopRef = React.useRef(null);
  const burgersRef = React.useRef(null);
  const papasRef = React.useRef(null);
  const dipsRef = React.useRef(null);
  const bebidasRef = React.useRef(null);

  // Scroll row refs (progress bar + nudge)
  const burgersScrollRef = React.useRef(null);
  const burgersListRef = React.useRef(null);
  const papasScrollRef = React.useRef(null);
  const dipsScrollRef = React.useRef(null);
  const bebidasScrollRef = React.useRef(null);

  const burgersById = React.useMemo(() => indexById(burgers), []);
  const featuredBurger = dailyFeatureBurgerId
    ? burgersById[dailyFeatureBurgerId]
    : null;
  // La recomendada se marca todos los días en su fila y su modal.
  const featuredTagFor = (burgerId) =>
    burgerId && burgerId === dailyFeatureBurgerId
      ? dailyFeatureWeekdayLabel
        ? `recomendada del ${dailyFeatureWeekdayLabel.toLowerCase()}`
        : "recomendada de hoy"
      : null;

  const burgerItems = React.useMemo(
    () =>
      BURGER_ROWS.map((entry) => {
        const burger = burgersById[entry.id];
        if (!burger) return null;
        return { ...entry, burger };
      })
      .filter(Boolean)
      .sort((a, b) => {
        const aUnavail = isItemUnavailable(a.burger) ? 1 : 0;
        const bUnavail = isItemUnavailable(b.burger) ? 1 : 0;
        return aUnavail - bUnavail;
      }),
    [burgersById],
  );

  const papasById = React.useMemo(() => indexPapasById(papasData), []);
  const papasBase = React.useMemo(() => buildPapasBase(papasById), [papasById]);
  const optionsBySize = React.useMemo(
    () => buildPapasOptionsBySize(papasById),
    [papasById],
  );
  const dipItems = dips;

  // Scroll progress (0..1) per row
  const burgerProgress = useScrollProgress(burgersScrollRef);
  const papasProgress = useScrollProgress(papasScrollRef);
  const dipsProgress = useScrollProgress(dipsScrollRef);
  const bebidasProgress = useScrollProgress(bebidasScrollRef);

  // Desktop carousel controls (arrows, wheel, drag)
  const burgersControls = useCarouselControls(burgersScrollRef, 320);
  const papasControls = useCarouselControls(papasScrollRef, 260);
  const dipsControls = useCarouselControls(dipsScrollRef, 220);
  const bebidasControls = useCarouselControls(bebidasScrollRef, 220);

  // Altura real de la barra fija (cambia con el tamaño de letra y el ancho):
  // la usan scroll-margin-top de las secciones y el aire final en el CSS.
  React.useLayoutEffect(() => {
    const el = stickyTopRef.current;
    if (!el) return undefined;
    const root = document.documentElement;
    const write = () => root.style.setProperty("--menu-sticky-h", `${el.offsetHeight}px`);
    write();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--menu-sticky-h");
    };
  }, []);

  // Marcar sección activa: la última cuyo tope ya pasó por debajo de la barra
  // fija (+ 8px de aire). Como el final de la página tiene espacio de sobra,
  // incluso Dips y Bebidas pueden llegar hasta ahí.
  React.useEffect(() => {
    const refs = [
      { id: "burgers", ref: burgersRef },
      { id: "papas", ref: papasRef },
      { id: "dips", ref: dipsRef },
      { id: "bebidas", ref: bebidasRef },
    ];

    function updateActive() {
      const stickyH = stickyTopRef.current?.offsetHeight ?? 0;
      const line = stickyH + 8 + 4;
      let current = refs[0].id;
      for (const { id, ref } of refs) {
        const el = ref.current;
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) current = id;
      }
      setActiveSection(current);
    }

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive);

    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  // Nudge animation on burger row at mount (once, after 600ms)
  React.useEffect(() => {
    const el = burgersScrollRef.current;
    if (!el) return;
    const timer = setTimeout(() => {
      const TARGET = 72, DURATION = 420, RETURN_DELAY = 180;
      el.style.scrollSnapType = "none";
      let start = null, rafId;
      function ease(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
      function animateForward(ts) {
        if (!start) start = ts;
        const t = Math.min((ts - start) / DURATION, 1);
        el.scrollLeft = ease(t) * TARGET;
        if (t < 1) { rafId = requestAnimationFrame(animateForward); }
        else { setTimeout(() => { start = null; rafId = requestAnimationFrame(animateBack); }, RETURN_DELAY); }
      }
      function animateBack(ts) {
        if (!start) start = ts;
        const t = Math.min((ts - start) / DURATION, 1);
        el.scrollLeft = TARGET * (1 - ease(t));
        if (t < 1) { rafId = requestAnimationFrame(animateBack); }
        else { el.style.scrollSnapType = ""; el.scrollLeft = 0; }
      }
      rafId = requestAnimationFrame(animateForward);
      return () => { cancelAnimationFrame(rafId); el.style.scrollSnapType = ""; };
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  function scrollToSection(id) {
    const map = { burgers: burgersRef, papas: papasRef, dips: dipsRef, bebidas: bebidasRef };
    // scroll-margin-top (CSS) deja el título justo debajo de la barra fija.
    map[id]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Burger actions
  function openBurger(burger, evt) {
    if (isItemUnavailable(burger)) {
      notifyUnavailableBurger(burger, getUnavailableReason(burger));
      return;
    }
    const rect = evt?.currentTarget?.getBoundingClientRect();
    const origin = rect
      ? {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          imageSrc: resolvePublicPath(burger.img || "/burgers/placeholder.svg"),
        }
      : null;
    setModalOrigin(origin);
    setActiveBurger(burger);
    setModalOpen(true);
  }

  // Domingo Crazy agotado: el botón del banner abre la recomendada del día
  // (con su precio de recomendada), igual que su propio banner.
  function openFeaturedFromCrazy(evt) {
    if (!featuredBurger) return;
    setModalSkipScroll(true);
    openBurger(featuredBurger, evt);
  }

  function addBurgerToCart(
    burger,
    size,
    { removedIngredients = [], extras = [], papas = [] } = {},
    { skipScroll = false } = {},
  ) {
    if (isBurgerSizeUnavailable(burger, size)) {
      notifyUnavailableBurger(burger, getBurgerSizeUnavailableReason(burger, size));
      return;
    }

    const price = getBurgerPriceInfo(burger, size, flash15PricingDate);
    const cartItem = buildBurgerCartItem(burger, size, price, removedIngredients, extras, papas);

    // Doble o triple con la promo activa: elegir la Coca de regalo.
    if (isCokePromoEligibleSize(size) && isCokePromoAvailable() && canOfferCokePromo(cartItem)) {
      cokePromo.openCokeModal(cartItem);
      return;
    }

    cart.add(cartItem);
    const hasCustomizations = removedIngredients.length > 0 || extras.length > 0 || papas.length > 0;
    toast.added(buildBurgerAddedToastText(burger.name, size, burger.id), {
      ms: hasCustomizations ? 1300 : 2200,
    });
    if (!skipScroll) scrollToBurgerCard(burger.id);
  }

  // Papas actions
  function openPapasModal(size) {
    if (!canAddItem()) return;
    const options = optionsBySize[size] || [];
    if (options.length === 1) {
      const [only] = options;
      if (showUnavailableError(only, TOAST_KEYS.PAPAS_OPTION_UNAVAILABLE?.(size, only.id))) return;
      const cartItem = buildPapasCartItem(size, only);
      if (!cartItem) return;
      cart.add(cartItem);
      toast.added(cartItem.name);
      return;
    }
    setActiveSize(size);
    setSelectedOptionId("sola");
    setPapasModalOpen(true);
  }

  function closePapasModal() {
    setPapasModalOpen(false);
    setActiveSize(null);
  }

  function addSelectedPapas() {
    if (!canAddItem()) return;
    if (!activeSize) return;
    const options = optionsBySize[activeSize] || [];
    const picked = options.find((opt) => opt.id === selectedOptionId);
    if (!picked) return;
    if (showUnavailableError(picked, TOAST_KEYS.PAPAS_OPTION_UNAVAILABLE?.(activeSize, picked.id))) return;
    const cartItem = buildPapasCartItem(activeSize, picked);
    if (!cartItem) return;
    cart.add(cartItem);
    toast.added(cartItem.name);
    closePapasModal();
  }

  return (
    <Page>
      <NavidadRibbon />
      {/* Barra fija: logo + botón de tema + pestañas, visible durante todo el scroll. */}
      <div className={styles.stickyTop} ref={stickyTopRef}>
        <BrandLogo />
        <SectionNav active={activeSection} onSelect={scrollToSection} />
        <NavidadLights hanging />
      </div>
      <NavidadBanner />
      <ArgentinaNamesNotice />
      <ClosedInlineNotice />
      {openingCopy ? <p className={styles.openingLine}>{openingCopy}</p> : null}

      {/* ── BURGERS ── */}
      <section
        ref={burgersRef}
        id="section-burgers"
        className={styles.section}>
        {/* Flash 30% off en simples/dobles: independiente del resto de las
            promos, se muestra siempre que esté activa (ver storeClosedMode).
            Si se corta antes de horario, el aviso de sold out ocupa su lugar
            el resto del día. */}
        {isFlash15Active ? (
          <Flash15Banner />
        ) : isFlash15SoldOut ? (
          <PromoSoldOutBanner />
        ) : null}
        {/* Campaña regalo: reemplaza a la recomendada / combo mientras dura. */}
        {regalo.campaignActive ? (
          <RegaloBanner
            message={regalo.message}
            tone={regalo.status === "ineligible" ? "warn" : "info"}
          />
        ) : null}
        {/* Cierre de la campaña regalo: cuenta lo que paso, hasta el fin del dia. */}
        {!regalo.campaignActive && isRegaloRecapActive(storeParts) ? (
          <div className={styles.recapStrip}>
            <strong>{REGALO_RECAP_TITLE}</strong> {REGALO_RECAP_SUBTITLE}
          </div>
        ) : null}
        {/* Domingo Crazy (solo 29/11): único protagonista de arriba. La
            recomendada del día conserva precio y se marca en su fila y modal. */}
        {isDomingoCrazyDay(storeDateKey) && burgersById[DOMINGO_CRAZY_BURGER_ID] ? (
          <DomingoCrazyBanner
            burger={burgersById[DOMINGO_CRAZY_BURGER_ID]}
            unavailable={isItemUnavailable(burgersById[DOMINGO_CRAZY_BURGER_ID])}
            soldOut={DOMINGO_CRAZY_SOLD_OUT}
            altBurger={featuredBurger}
            onOrderAlt={openFeaturedFromCrazy}
            onOrder={() =>
              addDomingoCrazyBurger({
                burger: burgersById[DOMINGO_CRAZY_BURGER_ID],
                cart,
                date: flash15PricingDate,
              })
            }
          />
        ) : null}
        {/* Cheese triple entretiempo (22 a 23 del 06/12): se monta y desmonta sola
            con el reloj de useStoreStatus. */}
        {triplePromoOn && burgersById[TRIPLE_PROMO_BURGER_ID] ? (
          <TriplePromoBanner
            normalPrice={burgersById[TRIPLE_PROMO_BURGER_ID].prices.triple}
            unavailable={isItemUnavailable(burgersById[TRIPLE_PROMO_BURGER_ID])}
            onOrder={() =>
              addTriplePromoBurger({
                burger: burgersById[TRIPLE_PROMO_BURGER_ID],
                cart,
                date: flash15PricingDate,
              })
            }
          />
        ) : null}
        {/* Promo Coca de regalo (dobles y triples): reemplaza a la recomendada mientras dura. */}
        {regalo.campaignActive || isDomingoCrazyDay(storeDateKey) || triplePromoOn ? null : cokeGiftOn ? (
          <CokeGiftFeature
            onCta={() =>
              burgersListRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
            }
          />
        ) : isCombo3Day(storeDateKey) ? (
          <Combo3Banner burgersById={burgersById} dateKey={storeDateKey} />
        ) : isComboCompletoActive(storeParts) ? (
          <ComboCompletoBanner onAdd={(text) => toast.added(text)} />
        ) : featuredBurger ? (
          <div className={styles.featuredWrap}>
            <BurgerDelDia
              burger={featuredBurger}
              weekdayLabel={dailyFeatureWeekdayLabel}
              eyebrow={dailyFeatureEyebrow}
              unavailable={isItemUnavailable(featuredBurger)}
              unavailableReason={getUnavailableReason(featuredBurger)}
              onOpen={(evt) => {
                setModalSkipScroll(true);
                openBurger(featuredBurger, evt);
              }}
              onAddToCart={(burger, size) =>
                addBurgerToCart(burger, size, {}, { skipScroll: true })
              }
            />
          </div>
        ) : (
          <ComboPremiumBanner
            burgersById={burgersById}
            bebidas={bebidas}
            cart={cart}
            onAdd={(text) => toast.added(text)}
          />
        )}

        {/* TEMP ARGENTINA MATCH DAY: cinta temática entre el hero y el listado. Quitar (o MATCH_DAY_CAMPAIGN=false) para revertir. */}
        {MATCH_DAY_CAMPAIGN ? (
          <div className={styles.matchDayRibbon}>
            <svg className={styles.matchDayRibbonIcon} viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.4" />
              <path d="M12 6.5 15.5 9l-1.3 4H9.8L8.5 9Z" stroke="currentColor" strokeWidth="1.1" />
            </svg>
            <span>ARMÁ TU PEDIDO ANTES DEL PARTIDO</span>
          </div>
        ) : null}


        <CombosSection
          featuredBurger={featuredBurger}
          pricingDate={flash15PricingDate}
          titleClassName={styles.sectionTitle}
          subClassName={styles.sectionSub}
          headClassName={styles.sectionHead}
        />

        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>burgers.</h2>
          <p className={styles.sectionSub}>todas con papas.</p>
          <MatchDayBadge>Las titulares</MatchDayBadge>
        </div>

        <div className={styles.carouselWrap} ref={burgersListRef}>
          <ChevronBtn dir="left" disabled={!burgersControls.canScrollLeft} onClick={burgersControls.scrollPrev} />
          <ChevronBtn dir="right" disabled={!burgersControls.canScrollRight} onClick={burgersControls.scrollNext} />
        <div
          className={styles.hscroll}
          ref={burgersScrollRef}
          data-section="burgers"
          onMouseDown={burgersControls.onMouseDown}
          onMouseMove={burgersControls.onMouseMove}
          onMouseUp={burgersControls.onMouseUp}
          onMouseLeave={burgersControls.onMouseLeave}>
          {burgerItems.map((entry, i) => {
            const burger = entry.burger;
            const isUnavailable = isItemUnavailable(burger);
            const unavailableReason = getUnavailableReason(burger);

            const simplePrice = getBurgerPriceInfo(burger, "simple", flash15PricingDate);
            const doublePrice = getBurgerPriceInfo(burger, "doble", flash15PricingDate);
            const triplePrice = getBurgerPriceInfo(burger, "triple", flash15PricingDate);
            const cuadruplePrice = getBurgerPriceInfo(burger, CUADRUPLE_SIZE, flash15PricingDate);
            const cuadrupleOff = isBurgerSizeUnavailable(burger, CUADRUPLE_SIZE);
            const cuadrupleText = `cuádruple · ${
              cuadrupleOff
                ? getBurgerSizeUnavailableReason(burger, CUADRUPLE_SIZE).toLowerCase()
                : formatMoney(cuadruplePrice.finalPrice)
            }`;

            return (
              <article
                key={burger.id}
                id={`burger-${burger.id}`}
                className={`${styles.burgerCard} ${isUnavailable ? styles.cardUnavailable : ""}`}
                role="button"
                tabIndex={0}
                onClick={(evt) => openBurger(burger, evt)}
                onKeyDown={(evt) => {
                  if (evt.key === "Enter" || evt.key === " ") {
                    evt.preventDefault();
                    openBurger(burger, evt);
                  }
                }}>
                {showRegaloPrices ? (
                  <span className={`${styles.badge} ${styles.regaloBadge}`}>{REGALO_BADGE}</span>
                ) : featuredTagFor(burger.id) ? (
                  <span className={styles.recoBadge}>{featuredTagFor(burger.id)}</span>
                ) : entry.badge ? (
                  <span className={styles.badge}>{entry.badge}</span>
                ) : null}
                <div className={styles.burgerImgWrap}>
                  <img
                    className={`${styles.burgerImg}${burger.id === "smoklahoma" ? ` ${styles.burgerImgSmoklahoma}` : ""}`}
                    src={resolvePublicPath(burger.img || "/burgers/placeholder.svg")}
                    srcSet={burgerThumbSrcSet(burger.img)}
                    sizes="(max-width: 600px) 40vw, 240px"
                    alt={burger.name}
                    width={900}
                    height={560}
                    loading={i < 2 ? "eager" : "lazy"}
                    fetchPriority={i < 2 ? "high" : "auto"}
                    decoding="async"
                  />
                </div>
                <div className={styles.burgerBody}>
                  <ProductName
                    as="h3"
                    className={styles.burgerName}
                    name={burger.shortName || burger.name}
                  />
                  {getEffectiveNotice(burger) ? (
                    <BurgerNotice notice={getEffectiveNotice(burger)} className={styles.burgerNotice} />
                  ) : null}
                  {burger.desc ? (
                    <p className={styles.burgerDesc}>{burger.desc}</p>
                  ) : null}
                  <div className={styles.burgerPrices}>
                    {[
                      { size: "simple", label: "Simple", info: simplePrice },
                      { size: "doble", label: "Doble", info: doublePrice },
                      { size: "triple", label: "Triple", info: triplePrice },
                    ]
                      .filter(({ info }) => typeof info.basePrice === "number" && info.basePrice > 0)
                      .map(({ size, label, info }) => (
                        <div key={size} className={styles.priceBtnWrap}>
                          <button
                            type="button"
                            className={styles.priceBtn}
                            disabled={isUnavailable}
                            aria-label={`${label.charAt(0)} ${(showRegaloPrices && size !== "triple") || info.hasDiscount ? `${formatMoney(info.basePrice)} ` : ""}${formatMoney(showRegaloPrices && size !== "triple" ? getRegaloPrice(info.basePrice) : info.finalPrice)}, agregar ${burger.name} ${label}`}
                            onClick={(evt) => {
                              evt.stopPropagation();
                              if (isUnavailable) {
                                notifyUnavailableBurger(burger, unavailableReason);
                                return;
                              }
                              addBurgerToCart(burger, size, {}, { skipScroll: true });
                            }}>
                            <span className={styles.priceBtnLabel} aria-hidden="true">{label.charAt(0)}</span>
                            {showRegaloPrices && size !== "triple" ? (
                              <>
                                <span className={styles.priceBtnOriginal}>
                                  {formatMoney(info.basePrice)}
                                </span>
                                <span className={`${styles.priceBtnValue} ${styles.regaloValue}`}>
                                  {formatMoney(getRegaloPrice(info.basePrice))}
                                </span>
                              </>
                            ) : (
                            <>
                            {info.hasDiscount ? (
                              <span className={styles.priceBtnOriginal}>
                                {formatMoney(info.basePrice)}
                              </span>
                            ) : null}
                            <span className={styles.priceBtnValue}>
                              {formatMoney(info.finalPrice)}
                            </span>
                            </>
                            )}
                          </button>
                          {cokeGiftOn && isCokePromoEligibleSize(size) && !info.hasDiscount ? (
                            <div className={styles.cokePromoLabel}>+ COCA GRATIS</div>
                          ) : info.offerId === FLASH_15_OFFER_ID ? (
                            <div className={styles.flash15Tag}>-30%</div>
                          ) : null}
                        </div>
                      ))}
                    {/* Cuádruple: venta directa, sin popup. */}
                    {cuadruplePrice.basePrice > 0 ? (
                      <div className={styles.priceBtnWrap}>
                        <button
                          type="button"
                          className={styles.priceBtn}
                          disabled={cuadrupleOff}
                          aria-label={`${cuadrupleText}, agregar ${burger.name} cuádruple`}
                          onClick={(evt) => {
                            evt.stopPropagation();
                            addBurgerToCart(burger, CUADRUPLE_SIZE, {}, { skipScroll: true });
                          }}
                          onKeyDown={(evt) => evt.stopPropagation()}>
                          <span className={styles.priceBtnValue}>{cuadrupleText}</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                  {isUnavailable ? (
                    <p className={styles.unavailableMsg}>{unavailableReason}</p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
        </div>
        <ScrollBar progress={burgerProgress} />
      </section>

      {/* ── PAPAS ── */}
      <section
        ref={papasRef}
        id="section-papas"
        className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>papas extra.</h2>
          <p className={styles.sectionSub}>Las burgers del menú ya incluyen papas. Estas son porciones extra.</p>
          <MatchDayBadge>Para compartir</MatchDayBadge>
        </div>
        <div className={styles.carouselWrap}>
          <ChevronBtn dir="left" disabled={!papasControls.canScrollLeft} onClick={papasControls.scrollPrev} />
          <ChevronBtn dir="right" disabled={!papasControls.canScrollRight} onClick={papasControls.scrollNext} />
        <div
          className={`${styles.hscroll} ${styles.hscrollCompact}`}
          ref={papasScrollRef}
          data-section="papas"
          onMouseDown={papasControls.onMouseDown}
          onMouseMove={papasControls.onMouseMove}
          onMouseUp={papasControls.onMouseUp}
          onMouseLeave={papasControls.onMouseLeave}>
          {papasBase.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.papasCard}
              onClick={() => openPapasModal(item.size)}>
              <span className={styles.papasName}>{item.label}</span>
              <span className={styles.papasPrice}>{formatMoney(item.basePrice)}</span>
            </button>
          ))}
        </div>
        </div>
        <ScrollBar progress={papasProgress} />
      </section>

      {/* ── DIPS ── */}
      <section
        ref={dipsRef}
        id="section-dips"
        className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            dips.
            <MatchDayBadge>Para mojar todo</MatchDayBadge>
          </h2>
        </div>
        <div className={styles.carouselWrap}>
          <ChevronBtn dir="left" disabled={!dipsControls.canScrollLeft} onClick={dipsControls.scrollPrev} />
          <ChevronBtn dir="right" disabled={!dipsControls.canScrollRight} onClick={dipsControls.scrollNext} />
        <div
          className={`${styles.hscroll} ${styles.hscrollSmall}`}
          ref={dipsScrollRef}
          data-section="dips"
          onMouseDown={dipsControls.onMouseDown}
          onMouseMove={dipsControls.onMouseMove}
          onMouseUp={dipsControls.onMouseUp}
          onMouseLeave={dipsControls.onMouseLeave}>
          {dipItems.map((item) => {
            const unavailable = isItemUnavailable(item);
            return (
              <button
                key={item.id}
                type="button"
                className={styles.bebidaCard}
                disabled={unavailable}
                onClick={() => {
                  if (!canAddItem()) return;
                  if (showUnavailableError(item, `dip-unavailable:${item.id}`)) return;
                  cart.add(createDipItem(item));
                  toast.added(item.name);
                }}>
                <div className={styles.bebidaInfo}>
                  <span className={styles.bebidaName}>{item.name}</span>
                  {item.desc ? (
                    <span className={styles.dipDesc}>{item.desc}</span>
                  ) : null}
                  {item.ingredients ? (
                    <span className={styles.dipIngredients}>{item.ingredients}</span>
                  ) : null}
                </div>
                <span className={styles.bebidaPrice}>
                  {unavailable ? item.unavailableReason || "agotado" : formatMoney(item.price)}
                </span>
              </button>
            );
          })}
        </div>
        </div>
        <ScrollBar progress={dipsProgress} />
      </section>

      {/* ── BEBIDAS ── */}
      <section
        ref={bebidasRef}
        id="section-bebidas"
        className={styles.section}>
        <div className={styles.sectionHead}>
          <h2 className={styles.sectionTitle}>
            bebidas.
            <MatchDayBadge>Sumá bebida</MatchDayBadge>
          </h2>
        </div>
        <div className={styles.carouselWrap}>
          <ChevronBtn dir="left" disabled={!bebidasControls.canScrollLeft} onClick={bebidasControls.scrollPrev} />
          <ChevronBtn dir="right" disabled={!bebidasControls.canScrollRight} onClick={bebidasControls.scrollNext} />
        <div
          className={`${styles.hscroll} ${styles.hscrollSmall}`}
          ref={bebidasScrollRef}
          data-section="bebidas"
          onMouseDown={bebidasControls.onMouseDown}
          onMouseMove={bebidasControls.onMouseMove}
          onMouseUp={bebidasControls.onMouseUp}
          onMouseLeave={bebidasControls.onMouseLeave}>
          {[...cervezas, ...bebidas].filter((item) => !isComingSoon(item)).map((item) => {
            const isCerveza = item.subtitle !== undefined;
            const unavailable = isItemUnavailable(item);
            return (
              <button
                key={item.id}
                type="button"
                className={styles.bebidaCard}
                disabled={unavailable}
                onClick={() => {
                  if (isItemUnavailable(item)) {
                    toast.error(`${item.name}: ${getUnavailableReason(item)}`, {
                      key: `bebida-unavailable:${item.id}`,
                    });
                    return;
                  }
                  cart.add(isCerveza ? createCervezaItem(item) : createBebidaItem(item));
                  toast.added(item.name);
                }}>
                <div className={styles.bebidaInfo}>
                  <span className={styles.bebidaName}>{item.name}</span>
                  {item.subtitle ? (
                    <span className={styles.dipDesc}>{item.subtitle}</span>
                  ) : null}
                </div>
                <span className={styles.bebidaPrice}>
                  {unavailable ? getUnavailableReason(item) : formatMoney(item.price)}
                </span>
              </button>
            );
          })}
        </div>
        </div>
        <ScrollBar progress={bebidasProgress} />
        <ComingSoonDrinks items={[...cervezas, ...bebidas]} />
      </section>

      <InfoBlock />

      <BurgerModal
        open={modalOpen}
        burger={activeBurger}
        origin={modalOrigin}
        tag={featuredTagFor(activeBurger?.id)}
        onClose={() => {
          setModalOpen(false);
          setActiveBurger(null);
          setModalOrigin(null);
          setModalSkipScroll(false);
        }}
        onAdd={(burger, size, customization, opts = {}) => {
          addBurgerToCart(burger, size, customization, { skipScroll: modalSkipScroll });
          if (opts.wantsPapas && burger.id === "cheese_promo") {
            const porcion = papasData.find((p) => p.id === "porcion_extra");
            if (porcion) {
              const mejoras = opts.papasImprovements || [];
              const papasItems = mejoras
                .map((id) => {
                  if (id === "bacon") return papasData.find((p) => p.id === "papas_bacon");
                  return null;
                })
                .filter(Boolean);
              const papasPrice = papasItems.reduce((sum, p) => sum + p.price, 0);
              const papasOptionId = mejoras.length === 0 ? "solas" : mejoras.sort().join("_");
              const papasLabel =
                mejoras.length === 0
                  ? "Papas chicas solas"
                  : `Papas chicas con ${mejoras.map(() => "bacon").join(" y ")}`;
              cart.add({
                key: `papas:chica:${papasOptionId}`,
                name: papasLabel,
                qty: 1,
                unitPrice: porcion.price + papasPrice,
                extras: [],
                papas: papasItems,
                removedIngredientes: [],
                meta: { type: "papas", size: "chica", option: papasOptionId },
              });
            }
          }
          setModalOpen(false);
          setActiveBurger(null);
          setModalOrigin(null);
          setModalSkipScroll(false);
        }}
      />

      <PapasOptionModal
        open={papasModalOpen}
        title={activeSize === "chica" ? "Papas chicas" : "Papas grandes"}
        options={activeSize ? optionsBySize[activeSize] : []}
        selectedId={selectedOptionId}
        onSelect={setSelectedOptionId}
        onClose={closePapasModal}
        onConfirm={addSelectedPapas}
      />

      <CokePromoModal
        open={cokePromo.modalOpen}
        burgerName={cokePromo.pendingBurger?.name}
        size={cokePromo.pendingBurger?.meta?.size}
        expired={cokePromo.expired || (cokePromo.modalOpen && !cokeGiftOn)}
        selectedVariety={cokePromo.selectedVariety}
        onSelectVariety={cokePromo.selectVariety}
        onConfirm={() => {
          const sizeLabel = cokePromo.pendingBurger?.meta?.size === "triple" ? "Triple" : "Doble";
          if (cokePromo.confirmAndAdd(cart) === "added") {
            toast.added(`${sizeLabel} + Coca de regalo agregados`);
          }
        }}
        onAddWithoutGift={() => {
          const name = cokePromo.pendingBurger?.name;
          if (cokePromo.addWithoutGift(cart)) toast.added(name || "Burger agregada");
        }}
        onClose={cokePromo.cancel}
      />

    </Page>
  );
}
