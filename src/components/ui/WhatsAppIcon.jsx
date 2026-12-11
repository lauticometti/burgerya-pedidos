// Ícono de WhatsApp en línea, sin verde: toma el color del botón.
export default function WhatsAppIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false">
      <path d="M3 21l1.7-4.8A9 9 0 1 1 8 19.4L3 21z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8.9 7.6c.3-.1.7 0 .9.4l.8 1.8c.1.3 0 .5-.2.8l-.5.6c.8 1.6 2 2.8 3.7 3.5l.6-.7c.2-.2.5-.3.8-.2l1.7.8c.4.2.5.5.4.9-.3 1.1-1.4 1.7-2.5 1.6-3.8-.5-6.9-3.6-7.4-7.2-.1-1.1.6-2 1.7-2.3z"
      />
    </svg>
  );
}
