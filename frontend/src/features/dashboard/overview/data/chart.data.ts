export interface ChartPoint {
  m: string;
  paid: number;
  pend: number;
}

export const chartData: ChartPoint[] = [
  { m: 'Ene', paid: 62, pend: 10 },
  { m: 'Feb', paid: 70, pend: 14 },
  { m: 'Mar', paid: 58, pend: 8 },
  { m: 'Abr', paid: 82, pend: 16 },
  { m: 'May', paid: 76, pend: 20 },
  { m: 'Jun', paid: 90, pend: 24 },
];
