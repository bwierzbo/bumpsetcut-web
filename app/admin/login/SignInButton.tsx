"use client";
import { BUTTON } from "../styles";

import { useFormStatus } from "react-dom";

export function SignInButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${BUTTON} mt-6 w-full bg-primary-dark text-white hover:bg-secondary`}>
      {pending ? "Signing in" : "Sign in"}
    </button>
  );
}
