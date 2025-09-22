export interface AdminUserMetric {
  user: string;
  name: string;
  nickName?: string;
  imageURL?: string;       // <- novo
  bdi: number;             // percentual (ex.: 0.12 => 12%)
  saleValue: number;       // R$
  returnValue: number;     // R$
  avarageTicket: number;   // R$
  comission: number;       // R$ (mudou!)
  avarageItems: number;
  goal: number;            // R$
  valueDay: number;        // R$/dia (média/ritmo)
}

export interface AdminMonthlyMetrics {
  startDate: string;
  endDate: string;
  users: AdminUserMetric[];
}

// MOCK – troque pelo fetch real
export async function fetchAdminMonthlyMetrics(): Promise<AdminMonthlyMetrics> {
  await new Promise((r) => setTimeout(r, 700));
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    users: [
      { user: "u1", name: "WANIELLEN", nickName: "wani", imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Wani", bdi: 0.12, saleValue: 132_482, returnValue: 8_200, avarageTicket: 1_480, comission: 3_970, avarageItems: 1.2, goal: 100_000, valueDay: 5_200 },
      { user: "u2", name: "GIOVANA",   nickName: "gio",  imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Giovana", bdi: 0.08, saleValue: 97_060, returnValue: 3_200, avarageTicket: 1_210, comission: 2_560, avarageItems: 1.1, goal: 100_000, valueDay: 4_300 },
      { user: "u3", name: "IGOR",      nickName: "igor", imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Igor", bdi: 0.10, saleValue: 91_660, returnValue: 1_200, avarageTicket: 1_100, comission: 2_130, avarageItems: 1.0, goal: 100_000, valueDay: 4_100 },
      { user: "u4", name: "FRANCIELE", nickName: "fran", imageURL: "https://api.dicebear.com/7.x/thumbs/svg?seed=Fran", bdi: 0.11, saleValue: 86_544, returnValue: 800,   avarageTicket: 980,  comission: 1_740, avarageItems: 0.9, goal: 87_000,  valueDay: 3_950 },
    ],
  };
}
