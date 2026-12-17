"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const { error } = await browserClient().auth.signInWithPassword({
        email: String(f.get("email")),
        password: String(f.get("senha")),
      });
      if (error) throw error;
      window.location.href = "/admin";
    } catch {
      setError("E-mail ou senha incorretos.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="a-form">
      <label className="field">
        <span>E-mail</span>
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label className="field">
        <span>Senha</span>
        <input name="senha" type="password" required autoComplete="current-password" />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
