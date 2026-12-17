import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar | Painel Rovani", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const notice =
    erro === "config"
      ? "O Supabase ainda não foi configurado neste deploy. Preencha as variáveis de ambiente."
      : erro === "permissao"
        ? "Essa conta não tem acesso ao painel. Peça para liberar o papel de administradora."
        : null;
  return (
    <main className="admin-login">
      <div className="login-card">
        <img src="/logo-rovani.png" alt="" width={64} height={64} className="login-logo" />
        <h1>Painel da Rovani</h1>
        <p className="muted">Entre com o e-mail e a senha de administradora.</p>
        {notice && <p className="a-alert">{notice}</p>}
        <LoginForm />
      </div>
    </main>
  );
}
