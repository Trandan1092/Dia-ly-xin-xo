import React from 'react';

export const CartographicBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          {/* Hypsometric & Bathymetric Radial Glows */}
          <radialGradient id="hypso-amber" cx="14%" cy="32%" r="46%">
            <stop offset="0%" stopColor="var(--accent-amber)" stopOpacity="0.22" />
            <stop offset="55%" stopColor="var(--accent-terracotta)" stopOpacity="0.08" />
            <stop offset="100%" stopColor="var(--accent-amber)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="hypso-ocean" cx="76%" cy="54%" r="54%">
            <stop offset="0%" stopColor="var(--accent-ocean)" stopOpacity="0.20" />
            <stop offset="60%" stopColor="var(--accent-ocean)" stopOpacity="0.06" />
            <stop offset="100%" stopColor="var(--accent-ocean)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="hypso-sea-archipelago" cx="86%" cy="80%" r="38%">
            <stop offset="0%" stopColor="var(--accent-terracotta)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent-terracotta)" stopOpacity="0" />
          </radialGradient>

          {/* Landmass Relief Gradients */}
          <linearGradient id="land-grad-latam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--atlas-land-high)" stopOpacity="0.52" />
            <stop offset="55%" stopColor="var(--atlas-land)" stopOpacity="0.38" />
            <stop offset="100%" stopColor="var(--atlas-land)" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id="land-grad-eu" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--atlas-land)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--atlas-land-high)" stopOpacity="0.28" />
          </linearGradient>

          <linearGradient id="land-grad-sea" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--atlas-land-high)" stopOpacity="0.45" />
            <stop offset="65%" stopColor="var(--atlas-land)" stopOpacity="0.36" />
            <stop offset="100%" stopColor="var(--accent-ocean)" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Ambient Basin Lighting */}
        <rect width="1440" height="900" fill="url(#hypso-amber)" />
        <rect width="1440" height="900" fill="url(#hypso-ocean)" />
        <rect width="1440" height="900" fill="url(#hypso-sea-archipelago)" />

        {/* 1. Framed Map Sheet Margin & Degree Graduation Ticks */}
        <g opacity="0.48">
          <rect
            x="16"
            y="14"
            width="1408"
            height="872"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <rect
            x="22"
            y="20"
            width="1396"
            height="860"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.14"
            strokeWidth="0.7"
            strokeDasharray="18 6"
          />
          {/* Top & Bottom Meridian Ticks */}
          {Array.from({ length: 17 }, (_, i) => 110 + i * 76).map((x) => (
            <g key={`tx-${x}`}>
              <line x1={x} y1="14" x2={x} y2="21" stroke="var(--accent-ocean)" strokeOpacity="0.35" strokeWidth="1" />
              <line x1={x} y1="879" x2={x} y2="886" stroke="var(--accent-ocean)" strokeOpacity="0.35" strokeWidth="1" />
            </g>
          ))}
          {/* Left & Right Parallel Ticks */}
          {Array.from({ length: 11 }, (_, i) => 85 + i * 73).map((y) => (
            <g key={`ty-${y}`}>
              <line x1="16" y1={y} x2="23" y2={y} stroke="var(--accent-ocean)" strokeOpacity="0.35" strokeWidth="1" />
              <line x1="1417" y1={y} x2="1424" y2={y} stroke="var(--accent-ocean)" strokeOpacity="0.35" strokeWidth="1" />
            </g>
          ))}
        </g>

        {/* 2. Winkel-Tripel Bowed Globe Projection Graticule */}
        <g stroke="var(--accent-ocean)" strokeOpacity="0.14" strokeWidth="0.95">
          {/* Outer Globe Boundary Arcs */}
          <path d="M 180 20 Q -60 450 180 880" strokeOpacity="0.22" strokeWidth="1.2" />
          <path d="M 1260 20 Q 1500 450 1260 880" strokeOpacity="0.22" strokeWidth="1.2" />

          {/* Bowed Parallels */}
          <path d="M 48 118 Q 720 56 1392 118" />
          <path d="M 28 248 Q 720 200 1412 248" strokeDasharray="6 5" strokeOpacity="0.20" stroke="var(--accent-terracotta)" />
          <path d="M 22 350 Q 720 326 1418 350" />
          {/* Equator */}
          <path d="M 20 455 Q 720 455 1420 455" strokeWidth="1.35" strokeOpacity="0.22" />
          <path d="M 22 560 Q 720 584 1418 560" />
          {/* Tropic of Capricorn */}
          <path d="M 28 662 Q 720 710 1412 662" strokeDasharray="6 5" strokeOpacity="0.20" stroke="var(--accent-terracotta)" />
          <path d="M 48 792 Q 720 854 1392 792" />

          {/* Converging Curved Meridians */}
          <path d="M 335 20 Q 210 450 335 880" />
          <path d="M 525 20 Q 455 450 525 880" />
          <path d="M 720 20 L 720 880" strokeOpacity="0.18" />
          <path d="M 915 20 Q 985 450 915 880" />
          <path d="M 1105 20 Q 1230 450 1105 880" />
        </g>

        {/* Coordinate Labels */}
        <g
          fill="var(--ink-muted)"
          fillOpacity="0.58"
          fontSize="9.5"
          fontFamily="IBM Plex Mono, monospace"
        >
          <text x="32" y="238">23°27&apos;B · CHÍ TUYẾN BẮC</text>
          <text x="32" y="446">0°00&apos; · XÍCH ĐẠO</text>
          <text x="32" y="655">23°27&apos;N · CHÍ TUYẾN NAM</text>
          <text x="1235" y="38">105°Đ · KINH TUYẾN</text>
        </g>

        {/* 3. Portolan Rhumb Lines radiating from Compass Rose Center (1308, 560) */}
        <g stroke="var(--accent-brass)" strokeOpacity="0.11" strokeWidth="0.8">
          <line x1="1308" y1="560" x2="540" y2="20" />
          <line x1="1308" y1="560" x2="22" y2="195" />
          <line x1="1308" y1="560" x2="22" y2="560" />
          <line x1="1308" y1="560" x2="360" y2="880" />
          <line x1="1308" y1="560" x2="940" y2="20" />
        </g>

        {/* 4. Regional Landmasses & Physical Hypsometry */}
        {/* 4A. Left Region: Mỹ La-tinh (South American Coast, Andes Ridge & Amazon Basin) */}
        <g>
          {/* Continental Shelf Bathymetry Halo */}
          <path
            d="M 18 118 C 95 112, 180 142, 245 198 C 308 252, 345 318, 376 378 C 402 428, 366 492, 326 552 C 284 616, 232 690, 178 796 C 148 852, 108 876, 18 876"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.18"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <path
            d="M 18 96 C 108 92, 198 124, 266 184 C 334 244, 374 316, 405 382 C 434 442, 392 508, 352 572 C 308 640, 256 716, 202 820"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.10"
            strokeWidth="1"
          />

          {/* Primary Landmass Silhouette */}
          <path
            d="M 18 142 C 94 136, 165 162, 224 214 C 276 260, 314 322, 346 376 C 370 418, 336 476, 298 532 C 258 592, 212 666, 164 770 C 138 824, 102 856, 18 858 Z"
            fill="url(#land-grad-latam)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.34"
            strokeWidth="1.4"
          />

          {/* Andean Mountain Ridge Elevation Tiers (Đường bình độ cao) */}
          <path
            d="M 38 190 C 84 218, 106 286, 112 368 C 118 456, 102 548, 86 648 C 72 726, 62 786, 48 830"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.32"
            strokeWidth="1.3"
          />
          <path
            d="M 52 225 C 76 260, 88 318, 92 385 C 96 462, 82 542, 68 625 C 58 688, 50 742, 40 788"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.24"
            strokeWidth="1.1"
          />
          {/* Brazilian Highlands Contour Loops */}
          <ellipse
            cx="248"
            cy="428"
            rx="68"
            ry="44"
            transform="rotate(-22 248 428)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.22"
            strokeWidth="1.1"
          />
          <ellipse
            cx="248"
            cy="428"
            rx="40"
            ry="24"
            transform="rotate(-22 248 428)"
            fill="var(--accent-amber)"
            fillOpacity="0.09"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Dendritic Amazon River Basin */}
          <path
            d="M 94 316 C 142 328, 182 310, 232 326 C 272 338, 304 352, 336 364"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.38"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 130 264 C 154 288, 168 308, 186 320"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.28"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M 116 372 C 150 356, 178 342, 206 324"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.28"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M 176 388 C 202 368, 224 350, 246 332"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.24"
            strokeWidth="0.95"
            strokeLinecap="round"
          />

          {/* Andean Peak Marker */}
          <polygon points="94,458 88,468 100,468" fill="var(--accent-terracotta)" fillOpacity="0.55" />
          <text x="105" y="467" fill="var(--ink-muted)" fillOpacity="0.6" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            ▲ 6.961m
          </text>
        </g>

        {/* 4B. Upper-Center & Upper-Right: Châu Âu (European Peninsula, Mediterranean & Alps) */}
        <g>
          {/* Coastal Shelf */}
          <path
            d="M 885 20 C 902 58, 938 86, 982 96 C 1028 106, 1064 142, 1118 158 C 1185 178, 1265 162, 1345 196 L 1422 214"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.16"
            strokeWidth="1.1"
            strokeDasharray="4 4"
          />
          {/* Landmass Silhouette */}
          <path
            d="M 915 20 C 932 52, 964 76, 1006 84 C 1046 92, 1076 122, 1116 138 C 1152 152, 1190 128, 1224 146 C 1252 160, 1285 142, 1335 162 C 1372 176, 1400 176, 1422 184 L 1422 20 Z"
            fill="url(#land-grad-eu)"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.30"
            strokeWidth="1.3"
          />
          {/* Alpine Topographic Contours */}
          <path
            d="M 1118 68 C 1162 44, 1236 46, 1282 78 C 1326 108, 1316 156, 1268 174 C 1216 194, 1142 174, 1110 134 C 1088 104, 1094 82, 1118 68 Z"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.28"
            strokeWidth="1.15"
          />
          <path
            d="M 1148 84 C 1180 68, 1230 70, 1260 92 C 1288 112, 1280 144, 1246 156 C 1210 168, 1162 152, 1142 126 C 1128 108, 1130 92, 1148 84 Z"
            fill="var(--accent-amber)"
            fillOpacity="0.08"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <path
            d="M 1178 100 C 1196 92, 1224 94, 1238 106 C 1252 118, 1244 134, 1224 140 C 1204 146, 1180 136, 1172 122 C 1166 112, 1168 104, 1178 100 Z"
            fill="var(--accent-terracotta)"
            fillOpacity="0.11"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.32"
            strokeWidth="1"
          />
          <polygon points="1210,111 1205,120 1215,120" fill="var(--accent-terracotta)" fillOpacity="0.55" />
          <text x="1220" y="119" fill="var(--ink-muted)" fillOpacity="0.6" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            ▲ 4.808m
          </text>
        </g>

        {/* 4C. Lower-Right Region: Đông Nam Á (Indochina Peninsula & Maritime Archipelago) */}
        <g>
          {/* Deep Ocean Trench & Bathymetric Contours */}
          <path
            d="M 945 785 C 998 708, 1088 656, 1175 636 C 1258 616, 1348 634, 1422 680"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.20"
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <path
            d="M 915 815 C 975 724, 1076 664, 1176 644"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.12"
            strokeWidth="1"
          />

          {/* Indochina / Malay Peninsula Tip */}
          <path
            d="M 1038 565 C 1075 552, 1118 566, 1138 602 C 1158 638, 1136 682, 1152 718 C 1164 744, 1142 762, 1124 748 C 1106 734, 1102 694, 1084 662 C 1066 630, 1024 612, 1022 586 C 1022 574, 1028 569, 1038 565 Z"
            fill="url(#land-grad-sea)"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.34"
            strokeWidth="1.3"
          />
          {/* Mekong River Trace */}
          <path
            d="M 1068 574 C 1082 598, 1102 612, 1116 640 C 1126 660, 1122 678, 1130 692"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.36"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Fansipan Peak */}
          <polygon points="1086,594 1081,603 1091,603" fill="var(--accent-terracotta)" fillOpacity="0.55" />
          <text x="1095" y="602" fill="var(--ink-muted)" fillOpacity="0.6" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            ▲ 3.143m
          </text>

          {/* Maritime Archipelago Islands (Sumatra / Borneo / Java / Philippines inspired) */}
          <path
            d="M 1054 762 C 1094 744, 1148 754, 1184 780 C 1214 802, 1204 838, 1162 848 C 1118 858, 1054 832, 1038 802 C 1030 786, 1038 770, 1054 762 Z"
            fill="url(#land-grad-sea)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.32"
            strokeWidth="1.25"
          />
          <path
            d="M 1222 768 C 1272 742, 1344 748, 1388 782 C 1418 806, 1408 854, 1358 866 C 1304 878, 1240 848, 1216 812 C 1204 794, 1208 776, 1222 768 Z"
            fill="url(#land-grad-sea)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.32"
            strokeWidth="1.25"
          />
          <path
            d="M 1252 676 C 1276 662, 1314 668, 1328 690 C 1338 706, 1322 726, 1296 726 C 1270 726, 1244 708, 1244 690 C 1244 683, 1247 679, 1252 676 Z"
            fill="url(#land-grad-sea)"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          {/* Nested Island Relief Contours */}
          <ellipse
            cx="1308"
            cy="808"
            rx="48"
            ry="24"
            transform="rotate(14 1308 808)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <ellipse
            cx="1120"
            cy="798"
            rx="38"
            ry="18"
            transform="rotate(18 1120 798)"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
        </g>

        {/* 5. Animated Ocean Currents & Monsoon Trade Winds */}
        <g strokeLinecap="round">
          {/* Warm Equatorial & Monsoon Current (Terracotta/Amber) */}
          <path
            d="M 410 475 C 540 442, 680 448, 825 486"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.30"
            strokeWidth="1.6"
            strokeDasharray="10 6"
            className="atlas-current-flow"
          />
          <polyline
            points="814,477 828,487 812,492"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.40"
            strokeWidth="1.4"
            fill="none"
          />

          <path
            d="M 960 620 C 1030 584, 1110 572, 1196 588"
            stroke="var(--accent-amber)"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="8 6"
            className="atlas-current-flow"
          />
          <polyline
            points="1186,580 1199,589 1184,594"
            stroke="var(--accent-amber)"
            strokeOpacity="0.42"
            strokeWidth="1.3"
            fill="none"
          />

          {/* Cool North Atlantic / Subtropical Gyre Current (Ocean Teal) */}
          <path
            d="M 380 235 C 510 176, 680 164, 835 202"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeDasharray="10 6"
            className="atlas-current-flow"
          />
          <polyline
            points="824,193 838,203 822,208"
            stroke="var(--accent-ocean)"
            strokeOpacity="0.38"
            strokeWidth="1.4"
            fill="none"
          />
        </g>

        {/* 6. Ornate 16-Point Cartographic Compass Rose (Right Ocean Basin) */}
        <g transform="translate(1308, 560)" opacity="0.42">
          <circle cx="0" cy="0" r="64" stroke="var(--accent-ocean)" strokeOpacity="0.55" strokeWidth="1.1" />
          <circle
            cx="0"
            cy="0"
            r="56"
            stroke="var(--accent-terracotta)"
            strokeOpacity="0.55"
            strokeWidth="1.1"
            strokeDasharray="3 4"
          />
          <circle cx="0" cy="0" r="42" stroke="var(--accent-ocean)" strokeOpacity="0.35" strokeWidth="0.8" />

          {/* Degree Tick Marks around Compass Bezel */}
          {Array.from({ length: 24 }, (_, idx) => idx * 15).map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const rIn = deg % 45 === 0 ? 52 : 55;
            const rOut = 60;
            return (
              <line
                key={deg}
                x1={rIn * Math.cos(rad)}
                y1={rIn * Math.sin(rad)}
                x2={rOut * Math.cos(rad)}
                y2={rOut * Math.sin(rad)}
                stroke="var(--accent-ocean)"
                strokeOpacity="0.55"
                strokeWidth={deg % 45 === 0 ? '1.3' : '0.8'}
              />
            );
          })}

          {/* Secondary Intercardinal Points */}
          <polygon points="0,0 7,-7 34,-34 7,7" fill="var(--accent-ocean)" fillOpacity="0.48" />
          <polygon points="0,0 7,7 34,34 -7,7" fill="var(--accent-ocean)" fillOpacity="0.28" />
          <polygon points="0,0 -7,7 -34,34 -7,-7" fill="var(--accent-ocean)" fillOpacity="0.48" />
          <polygon points="0,0 -7,-7 -34,-34 7,-7" fill="var(--accent-ocean)" fillOpacity="0.28" />

          {/* Primary Cardinal Star */}
          <polygon points="0,-58 9,-9 0,0" fill="var(--accent-terracotta)" />
          <polygon points="0,-58 -9,-9 0,0" fill="var(--accent-terracotta)" fillOpacity="0.55" />
          <polygon points="0,58 9,9 0,0" fill="var(--accent-ocean)" fillOpacity="0.5" />
          <polygon points="0,58 -9,9 0,0" fill="var(--accent-ocean)" />
          <polygon points="58,0 9,-9 0,0" fill="var(--accent-ocean)" fillOpacity="0.5" />
          <polygon points="58,0 9,9 0,0" fill="var(--accent-ocean)" />
          <polygon points="-58,0 -9,-9 0,0" fill="var(--accent-ocean)" />
          <polygon points="-58,0 -9,9 0,0" fill="var(--accent-ocean)" fillOpacity="0.5" />

          <circle cx="0" cy="0" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-terracotta)" strokeWidth="1.5" />

          <text
            x="0"
            y="-69"
            textAnchor="middle"
            fill="var(--accent-terracotta)"
            fontSize="11.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            B
          </text>
          <text
            x="0"
            y="79"
            textAnchor="middle"
            fill="var(--accent-ocean)"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            N
          </text>
          <text
            x="74"
            y="4"
            textAnchor="middle"
            fill="var(--accent-ocean)"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            Đ
          </text>
          <text
            x="-74"
            y="4"
            textAnchor="middle"
            fill="var(--accent-ocean)"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="IBM Plex Mono, monospace"
          >
            T
          </text>
        </g>

        {/* 7. Atlas Scale Bar & Hypsometric Elevation Key (Lower-Left Margin) */}
        <g transform="translate(38, 846)" opacity="0.54">
          {/* Hypsometric Elevation Swatches */}
          <rect x="0" y="-18" width="18" height="6" fill="var(--accent-ocean)" fillOpacity="0.45" />
          <rect x="18" y="-18" width="18" height="6" fill="var(--atlas-land)" fillOpacity="0.75" />
          <rect x="36" y="-18" width="18" height="6" fill="var(--atlas-land-high)" fillOpacity="0.85" />
          <rect x="54" y="-18" width="18" height="6" fill="var(--accent-terracotta)" fillOpacity="0.55" />
          <text x="78" y="-12" fill="var(--ink-muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            0m · 500m · 1500m · 3000m+
          </text>

          {/* Scale Bar */}
          <line x1="0" y1="6" x2="140" y2="6" stroke="var(--ink-muted)" strokeWidth="1.2" />
          <line x1="0" y1="2" x2="0" y2="10" stroke="var(--ink-muted)" strokeWidth="1.2" />
          <line x1="70" y1="3" x2="70" y2="9" stroke="var(--ink-muted)" strokeWidth="1" />
          <line x1="140" y1="2" x2="140" y2="10" stroke="var(--ink-muted)" strokeWidth="1.2" />
          <rect x="0" y="4" width="70" height="2.5" fill="var(--ink-muted)" />
          <text x="0" y="20" fill="var(--ink-muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            0
          </text>
          <text x="61" y="20" fill="var(--ink-muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            500
          </text>
          <text x="122" y="20" fill="var(--ink-muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            1000 km
          </text>
        </g>
      </svg>
    </div>
  );
};
