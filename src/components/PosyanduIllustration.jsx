export default function PosyanduIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Lingkaran konsentris samar */}
      <circle cx="215" cy="155" r="78" stroke="white" strokeOpacity="0.10" strokeWidth="1.5" />
      <circle cx="215" cy="155" r="115" stroke="white" strokeOpacity="0.08" strokeWidth="1.5" />
      <circle cx="215" cy="155" r="152" stroke="white" strokeOpacity="0.05" strokeWidth="1.5" />

      {/* Aksen tanda plus (+) */}
      <g stroke="white" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round">
        <path d="M58 102V122M48 112H68" />
        <path d="M104 226V242M96 234H112" />
        <path d="M302 82V98M294 90H310" />
        <path d="M324 214V234M314 224H334" />
      </g>

      {/* Aksen titik-titik kecil */}
      <circle cx="88" cy="166" r="3" fill="#99F6E4" fillOpacity="0.6" />
      <circle cx="272" cy="54" r="3" fill="#99F6E4" fillOpacity="0.5" />
      <circle cx="316" cy="162" r="2.5" fill="#99F6E4" fillOpacity="0.5" />
      <circle cx="264" cy="250" r="3.5" fill="#99F6E4" fillOpacity="0.6" />

      {/* Kalender miring */}
      <g transform="translate(132, 74) rotate(-9)">
        {/* Badan Kalender */}
        <rect x="0" y="14" width="128" height="122" rx="18" fill="#E6FDF7" />
        {/* Header Kalender */}
        <path
          d="M0 32C0 22.0589 8.05887 14 18 14H110C119.941 14 128 22.0589 128 32V46H0V32Z"
          fill="#8CEAD3"
        />
        {/* Pin / Ring Kalender */}
        <rect x="26" y="0" width="9" height="24" rx="4.5" fill="#CCFBF1" />
        <rect x="93" y="0" width="9" height="24" rx="4.5" fill="#CCFBF1" />

        {/* Grid Tanggal (3 baris x 4 kolom) */}
        {/* Baris 1 */}
        <rect x="18" y="60" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="43" y="60" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="68" y="60" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="93" y="60" width="17" height="14" rx="4" fill="#B2F0E1" />
        {/* Baris 2 (1 kotak aktif warna teal tua) */}
        <rect x="18" y="82" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="43" y="82" width="17" height="14" rx="4" fill="#0F766E" />
        <rect x="68" y="82" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="93" y="82" width="17" height="14" rx="4" fill="#B2F0E1" />
        {/* Baris 3 */}
        <rect x="18" y="104" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="43" y="104" width="17" height="14" rx="4" fill="#B2F0E1" />
        <rect x="68" y="104" width="17" height="14" rx="4" fill="#B2F0E1" />
      </g>

      {/* Badge Lingkaran Hati + Detak di Pojok Kanan Bawah Kalender */}
      <g transform="translate(262, 198)">
        <circle cx="0" cy="0" r="34" fill="#B5F5E4" stroke="#E6FDF7" strokeWidth="3" />
        <path
          d="M0 13.5C-0.5 13.5 -1 13.3 -1.4 12.9C-9.5 6.2 -14 1.8 -14 -4.2C-14 -9.1 -10.2 -13 -5.4 -13C-2.8 -13 -0.9 -11.8 0 -10.3C0.9 -11.8 2.8 -13 5.4 -13C10.2 -13 14 -9.1 14 -4.2C14 1.8 9.5 6.2 1.4 12.9C1 13.3 0.5 13.5 0 13.5Z"
          fill="#0F766E"
        />
        <path
          d="M-9.5 -2.5H-4.5L-2.2 -7.5L1.2 2.5L3.8 -2.5H9.5"
          stroke="#E6FDF7"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}