import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polyline,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { FONTS, Palette } from '../constants/theme';
import { niceScale } from '../utils/calculations';
import { fmt, inrShort, ok } from '../utils/format';

export interface ComboChartItem {
  key: string;
  label: string;
  title?: string;
  spend: number;
  mileage: number | null;
}

interface ComboChartProps {
  items: ComboChartItem[];
  eff: string | null;
  sel?: string;
  solidAll?: boolean;
  maxLabels?: number;
  height?: number;
  g1: string;
  g2: string;
  palette: Palette;
  onSelect?: (key: string) => void;
}

export function ComboChart({
  items,
  eff,
  sel,
  solidAll = false,
  maxLabels = 8,
  height = 230,
  g1,
  g2,
  palette,
  onSelect,
}: ComboChartProps) {
  const [width, setWidth] = useState(320);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - width) > 2) setWidth(Math.round(w));
  };

  const W = Math.max(260, width);
  const H = height;
  const pl = 48;
  const pr = eff ? 42 : 12;
  const pt = 14;
  const pb = 28;
  const ih = H - pt - pb;
  const iw = W - pl - pr;

  const maxS = niceScale(Math.max(1, ...items.map((i) => i.spend)));
  const ms = items.map((i) => i.mileage).filter(ok);
  const maxM = ms.length && eff ? niceScale(Math.max(...ms) * 1.05) : null;
  const cw = iw / Math.max(items.length, 1);
  const bw = Math.min(34, cw * 0.62);
  const step = Math.max(1, Math.ceil(items.length / Math.min(maxLabels, Math.max(1, Math.floor(iw / 46)))));

  const pts = maxM
    ? items
        .map((it, i) => (ok(it.mileage) ? `${pl + i * cw + cw / 2},${pt + ih - (it.mileage / maxM) * ih}` : null))
        .filter((x): x is string => Boolean(x))
    : [];

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      <Svg width={W} height={H}>
        <Defs>
          <LinearGradient id="barg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={g2} />
            <Stop offset="1" stopColor={g1} />
          </LinearGradient>
        </Defs>

        {[0, 1, 2, 3, 4].map((i) => {
          const y = pt + ih - (ih * i) / 4;
          return (
            <G key={i}>
              <Line
                x1={pl}
                x2={W - pr}
                y1={y}
                y2={y}
                stroke={palette.line}
                strokeWidth={1}
                strokeDasharray="3,4"
              />
              <SvgText
                x={pl - 8}
                y={y + 4}
                textAnchor="end"
                fontFamily={FONTS.mono}
                fontSize={10.5}
                fill={palette.muted}
              >
                {inrShort((maxS * i) / 4)}
              </SvgText>
              {maxM ? (
                <SvgText
                  x={W - pr + 8}
                  y={y + 4}
                  fontFamily={FONTS.mono}
                  fontSize={10.5}
                  fill={palette.ink}
                  opacity={0.7}
                >
                  {fmt((maxM * i) / 4, (maxM / 4) % 1 ? 1 : 0)}
                </SvgText>
              ) : null}
            </G>
          );
        })}

        {items.map((it, i) => {
          const x = pl + i * cw + (cw - bw) / 2;
          const h = (it.spend / maxS) * ih;
          const isSel = solidAll || it.key === sel || (!sel && i === items.length - 1);
          return (
            <G key={it.key} onPress={onSelect ? () => onSelect(it.key) : undefined}>
              <Rect x={pl + i * cw} y={pt} width={cw} height={ih} fill="transparent" />
              <Rect
                x={x}
                y={pt + ih - Math.max(h, it.spend > 0 ? 2 : 0)}
                width={bw}
                height={Math.max(h, it.spend > 0 ? 2 : 0)}
                rx={4}
                fill="url(#barg)"
                opacity={isSel ? 1 : 0.45}
              />
              {i % step === 0 ? (
                <SvgText
                  x={pl + i * cw + cw / 2}
                  y={H - 8}
                  textAnchor="middle"
                  fontFamily={FONTS.bodyBold}
                  fontSize={10.5}
                  fill={palette.muted}
                >
                  {it.label}
                </SvgText>
              ) : null}
            </G>
          );
        })}

        {maxM && pts.length > 1 ? (
          <Polyline
            points={pts.join(' ')}
            fill="none"
            stroke={palette.ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}

        {maxM
          ? items.map((it, i) => {
              if (!ok(it.mileage)) return null;
              const cx = pl + i * cw + cw / 2;
              const cy = pt + ih - (it.mileage / maxM) * ih;
              return (
                <Circle
                  key={`dot-${it.key}`}
                  cx={cx}
                  cy={cy}
                  r={4}
                  fill={palette.surface}
                  stroke={palette.ink}
                  strokeWidth={2.5}
                />
              );
            })
          : null}
      </Svg>
    </View>
  );
}

export interface LineChartItem {
  label: string;
  v: number;
}

interface LineChartProps {
  items: LineChartItem[];
  g1: string;
  palette: Palette;
}

export function LineChart({ items, g1, palette }: LineChartProps) {
  const [width, setWidth] = useState(320);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - width) > 2) setWidth(Math.round(w));
  };

  if (!items.length) return null;

  const W = Math.max(260, width);
  const H = 180;
  const pl = 48;
  const pr = 12;
  const pt = 14;
  const pb = 28;
  const ih = H - pt - pb;
  const iw = W - pl - pr;

  const vals = items.map((i) => i.v);
  let mn = Math.min(...vals);
  let mx = Math.max(...vals);
  const span = Math.max(mx - mn, mx * 0.04 || 1);
  mn = Math.max(0, Math.floor(mn - span * 0.25));
  mx = Math.ceil(mx + span * 0.25);

  const X = (i: number) => pl + (items.length === 1 ? iw / 2 : (iw * i) / (items.length - 1));
  const Y = (v: number) => pt + ih - ((v - mn) / Math.max(mx - mn, 1)) * ih;

  const pts = items.map((it, i) => [X(i), Y(it.v)] as [number, number]);
  const areaD = `M${pts[0][0]},${pt + ih} ${pts.map((p) => `L${p[0]},${p[1]}`).join(' ')} L${pts[pts.length - 1][0]},${pt + ih}Z`;
  const step = Math.max(1, Math.ceil(items.length / 7));
  const last = pts[pts.length - 1];

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      <Svg width={W} height={H}>
        <Defs>
          <LinearGradient id="areag" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={g1} stopOpacity={0.28} />
            <Stop offset="1" stopColor={g1} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {[0, 1, 2, 3].map((i) => {
          const v = mn + ((mx - mn) * i) / 3;
          const y = Y(v);
          return (
            <G key={i}>
              <Line
                x1={pl}
                x2={W - pr}
                y1={y}
                y2={y}
                stroke={palette.line}
                strokeWidth={1}
                strokeDasharray="3,4"
              />
              <SvgText
                x={pl - 8}
                y={y + 4}
                textAnchor="end"
                fontFamily={FONTS.mono}
                fontSize={10.5}
                fill={palette.muted}
              >
                ₹{fmt(v, 0)}
              </SvgText>
            </G>
          );
        })}
        <Path d={areaD} fill="url(#areag)" />
        <Polyline
          points={pts.map((p) => `${p[0]},${p[1]}`).join(' ')}
          fill="none"
          stroke={g1}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {items.map((it, i) =>
          i % step === 0 ? (
            <SvgText
              key={i}
              x={X(i)}
              y={H - 8}
              textAnchor="middle"
              fontFamily={FONTS.bodyBold}
              fontSize={10.5}
              fill={palette.muted}
            >
              {it.label}
            </SvgText>
          ) : null
        )}
        <Circle cx={last[0]} cy={last[1]} r={6} fill={palette.surface} stroke={g1} strokeWidth={3} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    overflow: 'hidden',
  },
});
