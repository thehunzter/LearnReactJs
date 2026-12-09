import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/context";
import { getSafeRedirect } from "../paths";
import { useState } from "react";

const schema = z.object({ email: z.email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
type Values = z.infer<typeof schema>;
export function LoginPage() {
  const { state, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const destination = getSafeRedirect(params.get("redirectTo"));
  return <section className="panel login"><p className="eyebrow">WELCOME BACK</p><h1>Log in</h1>
    {state.status === "unauthenticated" && state.message && <p role="alert">{state.message}</p>}
    <form onSubmit={handleSubmit(async values => {
      setError("");
      try { await login(values.email, values.password); navigate(destination, { replace: true }); }
      catch (error) { setError(error instanceof ApiError && error.status === 401 ? "Invalid email or password" : "Unable to log in. Please try again."); }
    })}>
      <label>Email<input type="email" autoComplete="username" {...register("email")} /></label>{errors.email && <p className="error">{errors.email.message}</p>}
      <label>Password<input type="password" autoComplete="current-password" {...register("password")} /></label>{errors.password && <p className="error">{errors.password.message}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={isSubmitting}>{isSubmitting ? "Signing in..." : "Log in"}</button>
    </form>
  </section>;
}
