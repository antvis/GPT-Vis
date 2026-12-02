export function HeroGuides({ className }: { className: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 240 205" fill="none" strokeWidth="1" focusable="false">
        <g stroke="currentColor" opacity=".38">
          <path d="M13 46v-8h9m198 0h9v8m0 118v8h-9m-198 0h-9v-8" />
          <path d="M41 61H217M41 86H217M41 111H217M41 136H217M41 161H217" />
          <path d="M65 60v101m35-101v101m35-101v101m35-101v101m35-101v101" strokeDasharray="2 4" />
        </g>
        <g stroke="currentColor" opacity=".56">
          <path d="M41 56v105h176m-176-100h-4m4 25h-4m4 25h-4m4 25h-4m4 25h-4" />
          <path d="M65 161v5m35-5v5m35-5v5m35-5v5m35-5v5" />
          <path d="m65 144 35-8 35-15 35 6 35-16" strokeDasharray="4 3" />
        </g>
        <path
          d="m65 136 35-25 35 12.5 35-37.5 35-25v100H65Z"
          fill="currentColor"
          fillOpacity=".08"
        />
        <path
          d="m65 136 35-25 35 12.5 35-37.5 35-25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <g fill="var(--site-paper)" stroke="currentColor" strokeWidth="1.2">
          <circle cx="65" cy="136" r="2.8" />
          <circle cx="100" cy="111" r="2.8" />
          <circle cx="135" cy="123.5" r="2.8" />
          <circle cx="170" cy="86" r="2.8" />
          <circle cx="205" cy="61" r="3.5" />
        </g>
        <g fill="currentColor" fontSize="8" fontFamily="monospace">
          <text x="14" y="24">
            FIG. 01 / SERIES
          </text>
          <text x="228" y="24" textAnchor="end">
            A / B
          </text>
          <text x="31" y="64" textAnchor="end">
            80
          </text>
          <text x="31" y="89" textAnchor="end">
            60
          </text>
          <text x="31" y="114" textAnchor="end">
            40
          </text>
          <text x="31" y="139" textAnchor="end">
            20
          </text>
          <text x="31" y="164" textAnchor="end">
            0
          </text>
          <text x="65" y="182" textAnchor="middle">
            01
          </text>
          <text x="100" y="182" textAnchor="middle">
            02
          </text>
          <text x="135" y="182" textAnchor="middle">
            03
          </text>
          <text x="170" y="182" textAnchor="middle">
            04
          </text>
          <text x="205" y="182" textAnchor="middle">
            05
          </text>
        </g>
        <path d="M65 192h140m-4-3 4 3-4 3" stroke="currentColor" opacity=".42" />
      </svg>
      <svg viewBox="0 0 240 205" fill="none" strokeWidth="1" focusable="false">
        <rect
          x="63"
          y="63"
          width="80"
          height="100"
          fill="var(--site-heading-mark)"
          fillOpacity=".17"
        />
        <g stroke="currentColor" opacity=".38">
          <path d="M14 46v-8h9m194 0h9v8m0 118v8h-9m-194 0h-9v-8" />
          <path d="M40 63H210M40 88H210M40 113H210M40 138H210M40 163H210" />
          <path d="M68 63v100m35-100v100m35-100v100m35-100v100m35-100v100" strokeDasharray="2 4" />
          <path d="M40 58v105h174" />
          <path d="M63 63v100m80-100v100" strokeDasharray="2 3" />
        </g>
        <path d="M40 104h170" stroke="var(--site-heading-mark)" strokeDasharray="4 3" />
        <path
          d="m68 138 35-24 35 10 35-53 35 17"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <g fill="var(--site-paper)" stroke="currentColor">
          <circle cx="68" cy="138" r="2.6" />
          <circle cx="103" cy="114" r="2.6" />
          <circle cx="138" cy="124" r="2.6" />
          <circle cx="208" cy="88" r="2.6" />
        </g>
        <circle cx="173" cy="71" r="9" stroke="currentColor" strokeDasharray="2 2" />
        <circle cx="173" cy="71" r="3" fill="currentColor" />
        <path d="M173 61V49h-28m-82 124v7h80v-7" stroke="currentColor" opacity=".72" />
        <g fill="currentColor" fontSize="8" fontFamily="monospace">
          <text x="14" y="24">
            FIG. 02 / ANNOTATION
          </text>
          <text x="226" y="24" textAnchor="end">
            01–03
          </text>
          <text x="143" y="52" textAnchor="end">
            maxY
          </text>
          <text x="103" y="193" textAnchor="middle">
            rangeX
          </text>
          <text x="206" y="117" textAnchor="end">
            mean
          </text>
        </g>
      </svg>
    </div>
  );
}
