import { RankingItem } from "../api/rankings.api";
import { Podium } from "./Podium";

export function RankingCard({ item }: { item: RankingItem }) {
  return <Podium data={item} />;
}
