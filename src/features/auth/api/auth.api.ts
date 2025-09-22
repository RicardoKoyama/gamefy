export type LoginDTO = { email: string; password: string };

export async function loginApi(data: LoginDTO) {
  await new Promise((r) => setTimeout(r, 600));

  if (data.email.includes("@") && data.password === "123456") {
    return { token: "fake-jwt-token", user: { name: "João", email: data.email } };
  }
  throw new Error("Credenciais inválidas");
}
