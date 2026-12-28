import { Label, Line, Ring, Ripples, Rope, Swimmer } from "@/components/palette/shapes";
import type { Paint } from "@/lib/palette";

const LANE = 85.5;
const FREE_LANE = 2;

const DAYS = ["Thu 7", "Fri 8", "Sat 9", "Sun 10", "Mon 11"];
const CHOSEN_DAY = "Sat 9";

const SLOTS = [
  { time: "06:30", isTaken: true },
  { time: "07:30", isChosen: true },
  { time: "08:30" },
];

/** The app of the same pool, where a visitor books a lane */
const PoolApp = ({ paint }: { paint: Paint }) => (
  <svg viewBox="0 0 390 844" className="block w-full">
    <rect width={390} height={844} fill={paint.text} />
    <Label x={24} y={74} size={34} fill={paint.bg} weight={800} stretch={112} spacing={-0.8}>
      Book a lane
    </Label>
    <Label x={24} y={102} size={17} fill={paint.bg}>
      The water is 27° today
    </Label>

    {DAYS.map((day, i) => {
      const [name, number] = day.split(" ");
      const ink = day === CHOSEN_DAY ? paint.onAccent : paint.bg;
      return (
        <g key={day} transform={`translate(${24 + i * 70} 128)`}>
          <rect width={62} height={78} rx={16} fill={day === CHOSEN_DAY ? paint.accent : paint.raised} />
          <Label x={31} y={30} size={15} fill={ink} anchor="middle">
            {name}
          </Label>
          <Label x={31} y={59} size={24} fill={ink} weight={700} anchor="middle">
            {number}
          </Label>
        </g>
      );
    })}

    <clipPath id="app-pool">
      <rect width={LANE * 4} height={316} rx={22} />
    </clipPath>
    <g transform="translate(24 230)" clipPath="url(#app-pool)">
      <rect width={LANE * 4} height={316} fill={paint.main} />
      <rect x={LANE * FREE_LANE} width={LANE} height={316} fill={paint.lane} />
      <Ripples
        at={[
          [10, 294, 0.8],
          [98, 130, 0.8],
          [104, 270, 0.8],
          [276, 90, 0.8],
          [272, 240, 0.8],
        ]}
        color={paint.ripple}
        width={3}
      />
      {[1, 2, 3].map((i) => (
        <Rope key={i} d={`M${LANE * i} 0V316`} width={7} color={paint.bg} otherColor={paint.detail} />
      ))}
      <Swimmer x={42} y={114} turn={-90} scale={0.66} suit={paint.swimmer} cap={paint.detail} wake={paint.ripple} />
      <Swimmer x={42} y={254} turn={-90} scale={0.66} suit={paint.swimmer} cap={paint.accent} wake={paint.ripple} />
      <Swimmer x={128} y={210} turn={90} scale={0.66} suit={paint.swimmer} cap={paint.accent} wake={paint.ripple} />
      <Swimmer x={300} y={172} turn={-90} scale={0.66} suit={paint.swimmer} cap={paint.bg} wake={paint.ripple} />
      <Ring x={213.5} y={190} r={25} color={paint.accent} otherColor={paint.bg} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${LANE * (i + 0.5)} 38)`}>
          <circle r={19} fill={i === FREE_LANE ? paint.accent : paint.bg} />
          <Label x={0} y={7} size={20} fill={i === FREE_LANE ? paint.onAccent : paint.text} weight={700} anchor="middle">
            {i + 1}
          </Label>
        </g>
      ))}
    </g>

    <Label x={24} y={588} size={18} fill={paint.bg} weight={700}>
      Lane 3 is free at
    </Label>
    {SLOTS.map(({ time, isTaken, isChosen }, i) => (
      <g key={time} transform={`translate(${24 + i * 117.5} 606)`}>
        <rect
          width={107}
          height={48}
          rx={12}
          fill={isChosen ? paint.bg : "none"}
          stroke={paint.bg}
          strokeOpacity={isTaken ? 0.35 : 0.9}
          strokeWidth={1.5}
        />
        <Label
          x={53.5}
          y={31}
          size={18}
          fill={isChosen ? paint.text : paint.bg}
          weight={600}
          anchor="middle"
          opacity={isTaken ? 0.55 : 1}
        >
          {time}
        </Label>
      </g>
    ))}
    <rect x={24} y={676} width={342} height={62} rx={16} fill={paint.accent} />
    <Label x={195} y={714} size={20} fill={paint.onAccent} weight={700} anchor="middle">
      Book Saturday, 07:30
    </Label>

    <g transform="translate(0 768)">
      <Line d="M56 14q7 -7 14 0t14 0M56 26q7 -7 14 0t14 0" color={paint.accent} width={4} />
      <rect x={140} y={4} width={28} height={28} rx={7} fill="none" stroke={paint.bg} strokeWidth={3} />
      <Line
        d="M140 13h28M148 0v7M160 0v7M224 18a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M237 10v8l6 4M307 32c0 -14 26 -14 26 0"
        color={paint.bg}
        width={3}
      />
      <circle cx={320} cy={11} r={7} fill="none" stroke={paint.bg} strokeWidth={3} />
      <rect x={128} y={60} width={134} height={5} rx={2.5} fill={paint.bg} />
    </g>
  </svg>
);

export default PoolApp;
