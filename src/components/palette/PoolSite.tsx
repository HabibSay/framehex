import type { ReactNode } from "react";
import { Duck, Label, Line, Parasol, Ring, Ripples, Rope, Swimmer } from "@/components/palette/shapes";
import type { Paint } from "@/lib/palette";

const POOL = "M640 -40H1200V600H760A120 120 0 0 1 640 480Z";

interface CardProps {
  x: number;
  color: string;
  ink: string;
  title: string;
  time: string;
  children: ReactNode;
}

const Card = ({ x, color, ink, title, time, children }: CardProps) => (
  <g transform={`translate(${x} 700)`}>
    <rect width={346} height={240} rx={18} fill={color} />
    {children}
    <Label x={24} y={42} size={24} fill={ink} weight={700} spacing={-0.3}>
      {title}
    </Label>
    <Label x={24} y={68} size={16} fill={ink}>
      {time}
    </Label>
  </g>
);

/** The website of a swimming pool that does not exist, in a browser window */
const PoolSite = ({ paint }: { paint: Paint }) => (
  <svg viewBox="0 0 1200 860" className="block w-full">
    <rect width={1200} height={860} fill={paint.bg} />
    <g transform="translate(0 48)">
      <path d={POOL} fill={paint.rim} transform="translate(-14 14)" />
      <path d={POOL} fill={paint.main} />
      <Ripples
        at={[
          [700, 90],
          [1080, 60],
          [1010, 300],
          [700, 330],
          [900, 300],
          [1090, 420, 1.2],
          [850, 540],
          [1040, 560],
          [720, 430, 1.1],
          [760, 130],
        ]}
        color={paint.ripple}
        width={4}
      />
      <Rope d="M640 372H1200" width={9} color={paint.bg} otherColor={paint.accent} />
      <Swimmer x={906} y={436} scale={1.12} suit={paint.swimmer} cap={paint.accent} wake={paint.ripple} />
      <Swimmer x={1040} y={528} scale={1.12} suit={paint.swimmer} cap={paint.detail} wake={paint.ripple} />
      <Ring x={772} y={268} r={46} turn={20} color={paint.detail} otherColor={paint.bg} />
      <Duck x={908} y={196} turn={-160} body={paint.accent} beak={paint.detail} eyes={paint.text} />
    </g>
    <Parasol x={1056} y={232} r={96} turn={12} color={paint.accent} otherColor={paint.bg} />
    <Parasol x={664} y={548} r={78} color={paint.detail} otherColor={paint.accent} />

    <rect width={1200} height={48} fill={paint.chrome} />
    {[26, 46, 66].map((x) => (
      <circle key={x} cx={x} cy={24} r={6} fill={paint.edge} />
    ))}
    <rect x={400} y={10} width={400} height={28} rx={14} fill={paint.bg} />
    <Label x={600} y={29.5} size={15} fill={paint.text} anchor="middle">
      northsidepool.example
    </Label>

    <g transform="translate(64 100)">
      <circle r={17} fill={paint.main} />
      <Line d="M-10 -3q5 -5 10 0t10 0M-10 5q5 -5 10 0t10 0" color={paint.bg} width={3} />
    </g>
    <Label x={92} y={108} size={23} fill={paint.text} weight={800} stretch={112}>
      Northside Pool
    </Label>
    {[
      { x: 700, label: "Hours" },
      { x: 784, label: "Lessons" },
      { x: 886, label: "Prices" },
    ].map(({ x, label }) => (
      <Label key={label} x={x} y={107} size={18} fill={paint.onMain} weight={600}>
        {label}
      </Label>
    ))}

    {["Swim", "outdoors", "all year"].map((line, i) => (
      <Label key={line} x={44} y={252 + i * 92} size={92} fill={paint.text} weight={800} stretch={112} spacing={-3}>
        {line}
      </Label>
    ))}
    <Label x={48} y={488} size={21} fill={paint.text}>
      Four heated lanes under the open sky.
    </Label>
    <Label x={48} y={517} size={21} fill={paint.text}>
      Book yours the day before.
    </Label>

    <rect x={56} y={578} width={660} height={92} rx={18} fillOpacity={0.18} />
    <rect x={48} y={562} width={668} height={92} rx={18} fill={paint.text} />
    {[
      { x: 76, label: "Day", value: "Saturday" },
      { x: 232, label: "Time", value: "07:30" },
      { x: 358, label: "Lane", value: "3" },
    ].map(({ x, label, value }) => (
      <g key={label}>
        <Label x={x} y={598} size={15} fill={paint.bg}>
          {label}
        </Label>
        <Label x={x} y={626} size={22} fill={paint.bg} weight={700}>
          {value}
        </Label>
      </g>
    ))}
    <rect x={504} y={578} width={196} height={60} rx={12} fill={paint.accent} />
    <Label x={602} y={615} size={20} fill={paint.onAccent} weight={700} anchor="middle">
      Book a lane
    </Label>

    <Card x={48} color={paint.detail} ink={paint.onDetail} title="Lessons" time="Monday to Friday">
      <Ring x={284} y={128} r={44} color={paint.accent} otherColor={paint.bg} />
    </Card>
    <Card x={427} color={paint.accent} ink={paint.onAccent} title="Family hour" time="Sunday, 10:00">
      <Duck x={284} y={120} turn={-25} body={paint.bg} beak={paint.detail} eyes={paint.text} />
    </Card>
    <Card x={806} color={paint.text} ink={paint.bg} title="Night swim" time="Friday, 21:00">
      <circle cx={276} cy={92} r={38} fill={paint.bg} />
      <circle cx={294} cy={82} r={34} fill={paint.text} />
    </Card>
  </svg>
);

export default PoolSite;
