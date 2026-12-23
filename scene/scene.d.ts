import type { Group, PointLight, Scene } from 'three';
export const A: { x: number; w: number; d: number }, B: { x: number; w: number; d: number };
export const FRONT: number, FLOOR_H: number, VFOV: number, POSE: Record<string, { p: number[]; yaw: number; pitch: number }>;
export function build(lite?: boolean): { scene: Scene; tower: Group; apt: Group; lamps: PointLight[] };
