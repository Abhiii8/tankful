import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { FONTS, Palette } from '../constants/theme';
import { niceMax } from '../utils/calculations';
import { fmt } from '../utils/format';

interface GaugeProps {
  val: number | null;
  best: number | null;
  last: number | null;
  g1: string;
  g2: string;
  palette: Palette;
  animKey: string;
}

export function Gauge({ val, best, last, g1, g2, palette, animKey }: GaugeProps) {
  const max = niceMax(Math.max(best || 0, val || 0, last || 0) * 1.12 || 20);
  const cx = 150;
  const cy = 142;
  const r = 116;

  const P = (f: number, rr = r): [number, number] => {
    const a = Math.PI * (1 - f);
    return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
  };

  const fullPath = `M${P(0)[0]},${P(0)[1]} A${r},${r} 0 0 1 ${P(1)[0]},${P(1)[1]}`;
  const targetFv = Math.min(1, (val || 0) / max);
  const arcLen = Math.PI * r;

  const anim = useRef(new Animated.Value(0)).current;
  const [fv, setFv] = useState(targetFv);

  useEffect(() => {
    anim.setValue(0);
    const id = anim.addListener(({ value }) => {
      setFv(targetFv * value);
    });
    Animated.timing(anim, {
      toValue: 1,
      duration: 950,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [animKey, targetFv]);

  const ticks = Array.from({ length: 21 }, (_, i) => {
    const a = Math.PI * (1 - i / 20);
    const r1 = r - 17;
    const r2 = r - (i % 5 ? 21 : 27);
    return {
      x1: cx + r1 * Math.cos(a),
      y1: cy - r1 * Math.sin(a),
      x2: cx + r2 * Math.cos(a),
      y2: cy - r2 * Math.sin(a),
      major: i % 5 === 0,
    };
  });

  const lastPt = last ? P(Math.min(1, last / max)) : null;

  return (
    <View style={{ width: '100%', maxWidth: 310, alignSelf: 'center' }}>
      <Svg viewBox="0 0 300 164" width="100%" height={164}>
        <Defs>
          <LinearGradient id="gg" gradientUnits="userSpaceOnUse" x1="34" y1="0" x2="266" y2="0">
            <Stop offset="0" stopColor={g1} />
            <Stop offset="1" stopColor={g2} />
          </LinearGradient>
        </Defs>
        <Path
          d={fullPath}
          stroke="rgba(255,255,255,0.09)"
          strokeWidth={16}
          fill="none"
          strokeLinecap="round"
        />
        {val ? (
          <>
            <Path
              d={fullPath}
              stroke="url(#gg)"
              strokeWidth={22}
              fill="none"
              strokeLinecap="round"
              strokeOpacity={0.22}
              strokeDasharray={`${(arcLen * fv).toFixed(2)} ${arcLen.toFixed(2)}`}
            />
            <Path
              d={fullPath}
              stroke="url(#gg)"
              strokeWidth={16}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${(arcLen * fv).toFixed(2)} ${arcLen.toFixed(2)}`}
            />
          </>
        ) : null}
        {ticks.map((t, i) => (
          <Line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#fff"
            strokeWidth={t.major ? 2 : 1}
            strokeOpacity={t.major ? 0.4 : 0.18}
          />
        ))}
        <SvgText
          x={P(0)[0]}
          y={cy + 20}
          textAnchor="middle"
          fontFamily={FONTS.mono}
          fontSize={11}
          fill="rgba(255,255,255,0.5)"
        >
          0
        </SvgText>
        <SvgText
          x={P(1)[0]}
          y={cy + 20}
          textAnchor="middle"
          fontFamily={FONTS.mono}
          fontSize={11}
          fill="rgba(255,255,255,0.5)"
        >
          {fmt(max, 0)}
        </SvgText>
        {lastPt ? (
          <Circle
            cx={lastPt[0]}
            cy={lastPt[1]}
            r={7}
            fill="#fff"
            stroke={palette.night}
            strokeWidth={3.5}
          />
        ) : null}
      </Svg>
    </View>
  );
}
