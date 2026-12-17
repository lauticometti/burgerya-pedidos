import { Link } from "react-router-dom";
import BrandLogo from "../../components/brand/BrandLogo";
import TopNav from "../../components/TopNav";
import Page from "../../components/layout/Page";
import PageTitle from "../../components/ui/PageTitle";
import Button from "../../components/ui/Button";
import styles from "./Envios.module.css";

const MAP_EMBED =
  "https://www.google.com/maps/d/u/0/embed?mid=1vZ5WYONqEpQPAtf54CTyGqv-YMtxQKQ&ll=-34.59483812296292%2C-58.630894771437305&z=14";
const MAP_FULL =
  "https://www.google.com/maps/d/u/0/viewer?mid=1vZ5WYONqEpQPAtf54CTyGqv-YMtxQKQ&ll=-34.59483812296292%2C-58.630894771437305&z=14";

export default function Envios() {
  return (
    <Page className={styles.page}>
      <BrandLogo />
      <TopNav />

      <PageTitle>Envíos</PageTitle>
      <p className={styles.lead}>
        En el mapa podés ver si llegamos hasta tu casa. El envío exacto lo
        calcula la web sola cuando marcás tu ubicación al hacer el pedido.
      </p>

      <div className={styles.mapCard}>
        <div className={styles.mapHeader}>
          <div>
            <div className={styles.mapTitle}>Mapa interactivo</div>
            <div className={styles.mapHint}>
              Tocá la lupa del mapa, escribí calle y altura y dale Enter.
            </div>
          </div>
          <a
            className={styles.mapLink}
            href={MAP_FULL}
            target="_blank"
            rel="noreferrer">
            Abrir en otra pestaña
          </a>
        </div>
        <div className={styles.mapFrame}>
          <iframe
            title="Zonas de envío"
            src={MAP_EMBED}
            loading="lazy"
            allowFullScreen
          />
        </div>
        <div className={styles.mapFoot}>
          <div className={styles.tag}>Zonas</div>
          <p className={styles.disclaimer}>
            El mapa muestra hasta dónde llegamos. El costo del envío aparece en
            tu total cuando marcás tu ubicación en el carrito.
          </p>
        </div>
      </div>

      <div className={styles.tips}>
        <div className={styles.tip}>
          <span className={styles.tipBadge}>1</span>
          <div className={styles.tipBody}>
            Escribí la dirección completa (por ejemplo "Av. Siempre Viva 742")
            para que el mapa te muestre la zona correcta.
          </div>
        </div>
        <div className={styles.tip}>
          <span className={styles.tipBadge}>2</span>
          <div className={styles.tipBody}>
            Para ver tu envío exacto, marcá tu ubicación en el mapa al hacer el pedido.
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Link to="/carrito">
          <Button variant="primary">Volver al carrito</Button>
        </Link>
        <Link to="/">
          <Button variant="ghost">Volver al menú</Button>
        </Link>
        <a href={MAP_FULL} target="_blank" rel="noreferrer">
          <Button variant="ghost">Abrir mapa completo</Button>
        </a>
      </div>
    </Page>
  );
}
