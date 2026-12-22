// Orthographic projection. Each horizontal slice uses the same local coordinates.
const mark =
  'M0 5H25L71 73 125 5 139 21 71 108Z M43 5H68L89 36 75 54Z M98 87L114 68 117 71 168 5H255L239 26H178L115 108Z M174 46H233L255 76 232 107H137L154 86H222L230 76 223 67H172L164 60Z'
const plate = 'M-163 -146L-146 -163H146L163 -146V146L146 163H-146L-163 146Z'
const metals = {
  edge: ['#85babc', '#d7ffff', '#659b9d', '#b2e4e2', '#518d94', '#eaffff', '#8ecccc'],
  glass: ['#c1e6eb', '#fff', '#f7fcff', '#def6f6', '#b5e6de'],
  base: ['#0b142a', '#354963', '#172945', '#071b31', '#2c5264', '#132238'],
  circuit: ['#162748', '#2c4860', '#152b43'],
  aqua: ['#068d83', '#5de7d1', '#20bcaf', '#087c75', '#93fff2'],
  side: ['#085556', '#147f76', '#053f46', '#118477', '#073e4b', '#11a392'],
  enamel: ['#37ccba', '#199e90', '#117f79', '#35b9ae'],
}
function Laminate({
  z,
  depth,
  material,
  face,
  logo = false,
}: {
  z: number
  depth: number
  material: string
  face: string
  logo?: boolean
}) {
  return (
    <g data-height={z} transform={'translate(0 ' + -z + ')'}>
      {Array.from({ length: depth }, (_, i) => (
        <use
          key={i}
          href={logo ? '#brand' : '#sheet'}
          y={depth - i}
          fill={'url(#' + material + ')'}
        />
      ))}
      <use
        href={logo ? '#brand' : '#sheet'}
        fill={'url(#' + face + ')'}
        stroke={logo ? '#9bfbed' : '#e7ffff'}
        strokeWidth=".95"
      />
    </g>
  )
}
export function Architecture() {
  return (
    <div className="architecture" aria-hidden="true">
      <svg viewBox="0 0 560 530" className="machine" fill="none">
        <defs>
          {Object.entries(metals).map(([id, colors]) => (
            <linearGradient
              key={id}
              id={id}
              x1="0"
              x2="1"
              y1="0"
              y2={['glass', 'enamel', 'circuit'].includes(id) ? 1 : 0}
            >
              {colors.map((color, i) => (
                <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
              ))}
            </linearGradient>
          ))}
          <filter id="haze" x="-50%" y="-60%" width="200%" height="230%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="soft">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <path id="sheet" d={plate} transform="matrix(.799 -.349 .602 .463 0 0)" />
          <path id="brand" d={mark} transform="matrix( .959 -.419 .722 .556 -163 22)" />
          <pattern id="micro" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".9" fill="#79bcb9" />
          </pattern>
          <g id="trace" stroke="#6cebd9" strokeWidth="1">
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d={`M${-95 + i * 19} 152v-24l16-16V83`} />
            ))}
            <path d="M-128 144V96l32-32h30M-134 144V90l32-32h30" />
            <circle cx="-126" cy="126" r="6" fill="#68f5da" />
          </g>
        </defs>
        <g stroke="#729eaa" opacity=".52" strokeWidth=".9">
          {[36, 524].flatMap((x) =>
            [65, 455].map((y) => <path key={x + '-' + y} d={`M${x - 5} ${y}h10m-5 -5v10`} />),
          )}
        </g>
        <g transform="translate(280 356)">
          <use href="#sheet" y="32" fill="#184758" opacity=".24" filter="url(#haze)" />
          <g className="float-unit">
            <Laminate z={0} depth={15} material="base" face="circuit" />
            <g data-plane="" transform="matrix(.799 -.349 .602 .463 0 0)">
              <path d={plate} fill="url(#micro)" opacity=".45" />
              {[0, 90, 180, 270].map((a) => (
                <use key={a} href="#trace" transform={'rotate(' + a + ')'} />
              ))}
            </g>
            <g data-height="54" transform="translate(0 -54)" opacity=".85">
              <Laminate z={0} depth={7} material="aqua" face="aqua" />
              <g data-plane="" transform="matrix(.799 -.349 .602 .463 0 0)">
                <path d={plate} transform="scale(.94)" stroke="#fff" strokeWidth="1.3" />
                <path
                  d={plate}
                  transform="scale(.88)"
                  stroke="#cafff9"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                />
              </g>
            </g>
            <g data-height="104" transform="translate(0 -104)" opacity=".75">
              <use href="#sheet" y="5" fill="url(#edge)" />
              <use href="#sheet" fill="#e2ffff" fillOpacity=".67" stroke="white" />
              <g data-plane="" transform="matrix(.799 -.349 .602 .463 0 0)">
                <path d={plate} fill="url(#micro)" stroke="white" transform="scale(.96)" />
              </g>
            </g>
            <Laminate z={152} depth={11} material="edge" face="glass" />
            <g data-height="152" transform="translate(0 -152)">
              <g data-plane="" transform="matrix(.799 -.349 .602 .463 0 0)">
                <path d={plate} transform="scale(.961)" stroke="white" strokeWidth="2" />
                <path
                  d="M-146 -108v-25l13-13h25M108 146h25l13-13v-25"
                  stroke="#54afad"
                  strokeWidth="2"
                />
                {[0, 90, 180, 270].map((a) => (
                  <circle
                    key={a}
                    transform={'rotate(' + a + ')'}
                    cx="131"
                    cy="131"
                    r="3.5"
                    fill="#63b2ad"
                    stroke="white"
                  />
                ))}
              </g>
              <use
                data-shadow=""
                href="#brand"
                x="0"
                y="6"
                fill="#00565a"
                opacity=".44"
                filter="url(#soft)"
              />
            </g>
            <Laminate z={181} depth={29} material="side" face="enamel" logo />
          </g>
        </g>
      </svg>
    </div>
  )
}
