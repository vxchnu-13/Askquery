"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const input = "mt-1 mb-4 w-full rounded-[10px] border border-[#3a3a3a] bg-black p-3";
const button = "zoom-sample block w-full rounded-[10px] px-4 py-3 text-center text-sm font-bold";
const secondary = `${button} mt-3 border border-[#3a3a3a] bg-[#161616]`;

export default function Login() {
  const [signup, setSignup] = useState(false);
  const [message, setMessage] = useState("");
  const notReady = "Accounts are not set up yet. Please use Try demo.";

  useEffect(() => {
    if (window.location.hash === "#signup") setSignup(true);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={(e) => { e.preventDefault(); setMessage(notReady); }}
        className="w-full max-w-md rounded-2xl border border-[#262626] bg-black p-8"
      >
        <Link href="/" className="font-bold">SQL Analyst</Link>
        <h1 className="my-6 text-3xl font-bold">{signup ? "Create account" : "Welcome back"}</h1>

        <label htmlFor="email" className="text-sm">Email</label>
        <input id="email" type="email" required placeholder="you@example.com" className={input} />

        <label htmlFor="password" className="text-sm">Password</label>
        <input id="password" type="password" required placeholder="Your password" className={input} />

        <button type="submit" className={`${button} bg-[#2563eb]`}>{signup ? "Sign up" : "Log in"}</button>
        <button type="button" onClick={() => setMessage(notReady)} className={secondary}>Continue with Google</button>
        <Link href="/dashboard" className={secondary}>Try demo</Link>

        {message && <p role="alert" className="mt-4 text-sm text-[#f87171]">{message}</p>}

        <p className="mt-5 text-center text-sm">
          {signup ? "Have an account? " : "New here? "}
          <button type="button" onClick={() => { setSignup(!signup); setMessage(""); }} className="font-bold underline">
            {signup ? "Log in" : "Create account"}
          </button>
        </p>
      </form>
    </main>
  );
}