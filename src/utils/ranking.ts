export interface RankRow {
  rank: number;
  name: string;
  points: number;
  isCurrent: boolean;
}

const FAKE = [
  { name: 'Carlos', points: 140 },
  { name: 'Ana', points: 130 },
  { name: 'Pedro', points: 80 },
  { name: 'Laura', points: 60 },
];

export function buildTopRanking(displayName: string, userPoints: number): RankRow[] {
  const label = displayName.trim() || 'Usuario actual';
  const merged = [
    ...FAKE.map((f) => ({ name: f.name, points: f.points, isCurrent: false })),
    { name: label, points: userPoints, isCurrent: true },
  ];
  merged.sort((a, b) => b.points - a.points);
  return merged.slice(0, 5).map((row, i) => ({
    rank: i + 1,
    name: row.name,
    points: row.points,
    isCurrent: row.isCurrent,
  }));
}
