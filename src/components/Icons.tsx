import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export function BrandLogo({ size = 32, g1, g2 }: { size?: number; g1: string; g2: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <LinearGradient id="bm" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={g1} />
          <Stop offset="1" stopColor={g2} />
        </LinearGradient>
      </Defs>
      <Rect x="1" y="1" width="30" height="30" rx="10" fill="url(#bm)" />
      <Path
        d="M16 6.5c3.8 4.8 6.3 8.2 6.3 11.4a6.3 6.3 0 0 1-12.6 0c0-3.2 2.5-6.6 6.3-11.4z"
        fill="#fff"
      />
      <Path
        d="M13 18.6a3 3 0 0 0 3 3"
        stroke="url(#bm)"
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function HomeIcon({ size = 22, color = '#626d84' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
      <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
    </Svg>
  );
}

export function HistoryIcon({ size = 22, color = '#626d84' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Path d="M9 6h12M9 12h12M9 18h12" />
      <Circle cx="4" cy="6" r="1.2" fill={color} />
      <Circle cx="4" cy="12" r="1.2" fill={color} />
      <Circle cx="4" cy="18" r="1.2" fill={color} />
    </Svg>
  );
}

export function ReportsIcon({ size = 22, color = '#626d84' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Path d="M5 20V11M11 20V5M17 20v-6M2 20h20" />
    </Svg>
  );
}

export function GarageIcon({ size = 22, color = '#626d84' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round">
      <Path d="M3 17v-4l2.2-5.2A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.3L21 13v4h-2.5M5.5 17H3m15.5 0h-13" />
      <Circle cx="7.5" cy="17" r="2" />
      <Circle cx="16.5" cy="17" r="2" />
      <Path d="M4 13h16" />
    </Svg>
  );
}

export function PumpIcon({ size = 28, color = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
      <Path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 7h5v4H7zM15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3" />
    </Svg>
  );
}

export function PlusIcon({ size = 28, color = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <Path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function WalletIcon({ size = 18, color = '#f25a24' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Rect x="3" y="6" width="18" height="13" rx="3" />
      <Path d="M3 10h18M16 15h2" />
    </Svg>
  );
}

export function RouteIcon({ size = 18, color = '#f25a24' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="6" cy="18" r="2.5" />
      <Circle cx="18" cy="6" r="2.5" />
      <Path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" />
    </Svg>
  );
}

export function OdoIcon({ size = 18, color = '#f25a24' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 14l4-4" />
      <Path d="M3.3 17a9 9 0 1 1 17.4 0" />
    </Svg>
  );
}

export function TagIcon({ size = 18, color = '#f25a24' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
      <Circle cx="7.5" cy="7.5" r="1.5" />
    </Svg>
  );
}

export function SearchIcon({ size = 18, color = '#626d84' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      <Circle cx="11" cy="11" r="7" />
      <Path d="M20 20l-3.5-3.5" />
    </Svg>
  );
}

export function CheckIcon({ size = 18, color = '#fff' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}
