"""Domain-specific practice generators for the `react/` folder.

9 topics; each lab uses the unix-simulator (grep / sed / cat / find on
seeded .tsx + .ts files) plus FS content predicates.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# Shared seed used by most React topics (small but realistic component tree).
def _react_files() -> dict[str, str]:
    return {
        "App.tsx": (
            "import { useState, useEffect } from \"react\"\n"
            "import { Counter } from \"./Counter\"\n"
            "export function App() {\n"
            "    const [count, setCount] = useState(0)\n"
            "    useEffect(() => { document.title = `count=${count}` }, [count])\n"
            "    return <Counter count={count} onInc={() => setCount(c => c + 1)} />\n"
            "}\n"
        ),
        "Counter.tsx": (
            "interface Props { count: number; onInc: () => void }\n"
            "export function Counter({ count, onInc }: Props) {\n"
            "    return (<button onClick={onInc}>clicks: {count}</button>)\n"
            "}\n"
        ),
        "package.json": "{\"name\":\"react-lab\",\"dependencies\":{\"react\":\"^18\"}}\n",
    }


# ---------------------------------------------------------------------------
# react-fundamentals
# ---------------------------------------------------------------------------
def gen_react_fundamentals() -> dict:
    scratch = "/home/student/react-fund"
    return practice(
        intro=(
            "React's core ideas: components, JSX, props, useState, useEffect.  "
            "Inspect a tiny `<App>` and `<Counter>` component tree, find every "
            "hook call, prop interface, and JSX tag — then add a sibling "
            "`<Reset>` component."
        ),
        labs=[
            lab(
                "explore",
                "⚛️ Lab 1 · Explore the component tree",
                "## Goal\nNavigate the seeded React lab.\n\n**Commands:** `ls`, `cat`, `find`",
                scratch_dir=scratch, files=_react_files(),
                challenges=[
                    challenge("rf-cd",     f"Move into the React fundamentals lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rf-find",   "Find every `.tsx` component file recursively.",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.tsx"),
                    challenge("rf-cat-app","Print `App.tsx`.", expect_command=r"^cat\s+.*App\.tsx"),
                    challenge("rf-cat-counter","Print `Counter.tsx`.", expect_command=r"^cat\s+.*Counter\.tsx"),
                    challenge("rf-pkg",    "Print `package.json` to find the React version.", expect_command=r"^cat\s+.*package\.json"),
                ],
            ),
            lab(
                "find-react-idioms",
                "🔎 Lab 2 · Find JSX, hooks, props",
                "## Goal\nGrep every `useState`/`useEffect`/JSX tag.\n\n**Commands:** `grep`, `grep -c`, `grep -r`",
                scratch_dir=scratch, files=_react_files(),
                challenges=[
                    challenge("ri-usestate", "Find every `useState(` call (recursive grep).",
                              expect_command=r"grep\s+-r\s+.*useState\("),
                    challenge("ri-useeffect","Find every `useEffect(` call in `App.tsx`.",
                              expect_command=r"grep\s+.*useEffect\(.*App\.tsx"),
                    challenge("ri-jsx",      "Find every JSX self-closing or opening tag `<Counter` in `App.tsx`.",
                              expect_command=r"grep\s+.*<Counter.*App\.tsx"),
                    challenge("ri-props",    "Find every `interface Props` declaration (recursive).",
                              expect_command=r"grep\s+-r\s+.*interface\s+Props"),
                    challenge("ri-count-hooks","COUNT all `use*(` hook calls in `App.tsx` (`grep -c`).",
                              expect_command=r"grep\s+-c\s+.*\buse[A-Z].*App\.tsx"),
                ],
            ),
            lab(
                "add-reset-component",
                "🔄 Lab 3 · Add a `<Reset>` component",
                "## Goal\nCreate a new sibling component file.\n\n**Commands:** `echo >`, `cat`",
                scratch_dir=scratch, files=_react_files(),
                challenges=[
                    challenge("re-create","Create `Reset.tsx` exporting `function Reset({ onReset }: { onReset: () => void })` returning a `<button>`.",
                              expect_fs=file_content(scratch + "/Reset.tsx", r"export\s+function\s+Reset")),
                    challenge("re-jsx","Confirm the new component contains a JSX `<button>` (grep `Reset.tsx`).",
                              expect_command=r"grep\s+.*<button.*Reset\.tsx"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-hooks
# ---------------------------------------------------------------------------
def gen_react_hooks() -> dict:
    scratch = "/home/student/react-hooks"
    files = {
        "useDebounced.ts": (
            "import { useState, useEffect } from \"react\"\n"
            "export function useDebounced<T>(value: T, ms: number): T {\n"
            "    const [v, setV] = useState(value)\n"
            "    useEffect(() => {\n"
            "        const id = setTimeout(() => setV(value), ms)\n"
            "        return () => clearTimeout(id)\n"
            "    }, [value, ms])\n"
            "    return v\n"
            "}\n"
        ),
        "Memoised.tsx": (
            "import { useMemo, useCallback, useState } from \"react\"\n"
            "export function Memoised({ items }: { items: number[] }) {\n"
            "    const [n, setN] = useState(0)\n"
            "    const total = useMemo(() => items.reduce((a, b) => a + b, 0), [items])\n"
            "    const onClick = useCallback(() => setN(c => c + 1), [])\n"
            "    return <button onClick={onClick}>{n} · {total}</button>\n"
            "}\n"
            "// TODO: add a useRef\n"
        ),
    }
    return practice(
        intro=(
            "Hooks like `useState`, `useEffect`, `useMemo`, `useCallback`, "
            "`useRef`, plus custom `use*` functions, are the React composition "
            "tool.  Inspect a custom `useDebounced` hook and a `Memoised` "
            "component using `useMemo` + `useCallback`."
        ),
        labs=[
            lab(
                "find-hooks",
                "🪝 Lab 1 · Find built-in hooks",
                "## Goal\nGrep every `use*(` call.\n\n**Commands:** `grep`, `grep -r`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("h-cd",       f"Move into the hooks lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("h-usememo",  "Find every `useMemo(` call.", expect_command=r"grep\s+-r\s+.*useMemo\("),
                    challenge("h-usecb",    "Find every `useCallback(` call.", expect_command=r"grep\s+-r\s+.*useCallback\("),
                    challenge("h-useeffect","Find every `useEffect(` call.", expect_command=r"grep\s+-r\s+.*useEffect\("),
                    challenge("h-deps",     "Find every dependency-array `}, [` pattern (recursive).",
                              expect_command=r"grep\s+-r\s+.*\}\s*,\s*\["),
                ],
            ),
            lab(
                "find-custom-hook",
                "🧩 Lab 2 · Find a custom hook",
                "## Goal\nLocate the `useDebounced` declaration & call sites.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ch-decl",  "Find the `useDebounced` declaration in `useDebounced.ts`.",
                              expect_command=r"grep\s+.*useDebounced.*useDebounced\.ts"),
                    challenge("ch-recur", "Recursively grep `^export function use` to list every custom hook export.",
                              expect_command=r"grep\s+-r\s+.*export\s+function\s+use"),
                ],
            ),
            lab(
                "add-ref",
                "📌 Lab 3 · Add a `useRef`",
                "## Goal\nAppend a `useRef<HTMLButtonElement>(null)` line.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ar-useref","Append `const ref = useRef<HTMLButtonElement>(null)` to `Memoised.tsx`.",
                              expect_fs=file_content(scratch + "/Memoised.tsx", r"useRef\s*<\s*HTMLButtonElement\s*>\s*\(\s*null\s*\)")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-state-effects
# ---------------------------------------------------------------------------
def gen_react_state_effects() -> dict:
    scratch = "/home/student/react-state"
    files = {
        "Form.tsx": (
            "import { useState, useEffect } from \"react\"\n"
            "export function Form() {\n"
            "    const [name, setName] = useState(\"\")\n"
            "    const [email, setEmail] = useState(\"\")\n"
            "    useEffect(() => { console.log(\"mounted\"); return () => console.log(\"unmounted\") }, [])\n"
            "    useEffect(() => { console.log(`name=${name}`) }, [name])\n"
            "    return <input value={name} onChange={e => setName(e.target.value)} />\n"
            "}\n"
            "// TODO: add a controlled checkbox\n"
        ),
    }
    return practice(
        intro=(
            "`useState` holds component state; `useEffect` runs side-effects.  "
            "Inspect a controlled form, find every state declaration and effect, "
            "spot the mount/unmount effect, and add a controlled checkbox."
        ),
        labs=[
            lab(
                "find-state-effects",
                "🔁 Lab 1 · Find state & effects",
                "## Goal\nGrep `useState` and `useEffect` calls.\n\n**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("se-cd",       f"Move into the state/effects lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("se-count",    "COUNT `useState` calls in `Form.tsx`.",
                              expect_command=r"grep\s+-c\s+useState.*Form\.tsx"),
                    challenge("se-effect-empty","Find the effect with empty deps `}, [])`.",
                              expect_command=r"grep\s+.*\}\s*,\s*\[\s*\]\s*\).*Form\.tsx"),
                    challenge("se-cleanup", "Find the cleanup `return () =>` line.",
                              expect_command=r"grep\s+.*return\s+\(\s*\)\s*=>.*Form\.tsx"),
                ],
            ),
            lab(
                "add-checkbox",
                "☑️ Lab 2 · Add a controlled checkbox",
                "## Goal\nAdd `const [agreed, setAgreed] = useState(false)` and `<input type=\"checkbox\">`.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ac-state","Append `const [agreed, setAgreed] = useState(false)` to `Form.tsx`.",
                              expect_fs=file_content(scratch + "/Form.tsx", r"useState\s*<?\s*(boolean\s*>?)?\s*\(\s*false\s*\)")),
                    challenge("ac-jsx",  "Append a JSX `<input type=\"checkbox\" checked={agreed} ... />` line to `Form.tsx`.",
                              expect_fs=file_content(scratch + "/Form.tsx", r"type=[\"']checkbox[\"']")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-rendering
# ---------------------------------------------------------------------------
def gen_react_rendering() -> dict:
    scratch = "/home/student/react-rendering"
    files = {
        "List.tsx": (
            "import { memo, useMemo } from \"react\"\n"
            "interface Item { id: number; name: string }\n"
            "export const Row = memo(function Row({ item }: { item: Item }) {\n"
            "    return <li>{item.name}</li>\n"
            "})\n"
            "export function List({ items }: { items: Item[] }) {\n"
            "    const sorted = useMemo(() => [...items].sort((a, b) => a.name.localeCompare(b.name)), [items])\n"
            "    return <ul>{sorted.map(it => <Row key={it.id} item={it} />)}</ul>\n"
            "}\n"
            "// TODO: add React.memo equality check\n"
        ),
    }
    return practice(
        intro=(
            "React's reconciler re-renders when state/props change.  `memo` "
            "and `useMemo` opt-into bailouts.  Find the `key` prop, `memo` "
            "wrappers, and a `useMemo` for sorting."
        ),
        labs=[
            lab(
                "find-bailouts",
                "🚧 Lab 1 · Find memoisation & keys",
                "## Goal\nGrep `memo`, `useMemo`, `key=`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rr-cd",     f"Move into the rendering lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rr-memo",   "Find every `memo(` call.", expect_command=r"grep\s+.*\bmemo\(.*List\.tsx"),
                    challenge("rr-usememo","Find the `useMemo(` call.", expect_command=r"grep\s+.*useMemo\(.*List\.tsx"),
                    challenge("rr-key",    "Find the `key=` JSX prop.", expect_command=r"grep\s+.*key=\{.*List\.tsx"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-context
# ---------------------------------------------------------------------------
def gen_react_context() -> dict:
    scratch = "/home/student/react-context"
    files = {
        "ThemeContext.tsx": (
            "import { createContext, useContext, useState, type ReactNode } from \"react\"\n"
            "type Theme = \"light\" | \"dark\"\n"
            "interface Ctx { theme: Theme; toggle: () => void }\n"
            "const ThemeContext = createContext<Ctx | null>(null)\n\n"
            "export function ThemeProvider({ children }: { children: ReactNode }) {\n"
            "    const [theme, setTheme] = useState<Theme>(\"light\")\n"
            "    const toggle = () => setTheme(t => t === \"light\" ? \"dark\" : \"light\")\n"
            "    return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>\n"
            "}\n"
            "export function useTheme(): Ctx {\n"
            "    const ctx = useContext(ThemeContext)\n"
            "    if (!ctx) throw new Error(\"useTheme outside ThemeProvider\")\n"
            "    return ctx\n"
            "}\n"
            "// TODO: add a Locale context\n"
        ),
    }
    return practice(
        intro=(
            "Context provides cross-cutting state without prop drilling.  Walk "
            "through a complete Theme context: `createContext`, `Provider`, "
            "`useContext` hook, error-guard, then add a sibling Locale context."
        ),
        labs=[
            lab(
                "anatomy-of-context",
                "🧠 Lab 1 · Anatomy of a Context",
                "## Goal\nFind `createContext`, `Provider`, `useContext`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ctx-cd",        f"Move into the context lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ctx-createctx", "Find the `createContext(` call.",
                              expect_command=r"grep\s+.*createContext\(.*ThemeContext\.tsx"),
                    challenge("ctx-provider",  "Find the `<ThemeContext.Provider` JSX tag.",
                              expect_command=r"grep\s+.*\.Provider.*ThemeContext\.tsx"),
                    challenge("ctx-usectx",    "Find every `useContext(` call.",
                              expect_command=r"grep\s+.*useContext\(.*ThemeContext\.tsx"),
                    challenge("ctx-guard",     "Find the error-guard line that throws if context is missing.",
                              expect_command=r"grep\s+.*throw\s+new\s+Error.*ThemeContext\.tsx"),
                ],
            ),
            lab(
                "add-locale-context",
                "🌐 Lab 2 · Add a Locale context",
                "## Goal\nAppend a parallel locale context.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("loc-ctx",  "Append `const LocaleContext = createContext<string>(\"en\")` to `ThemeContext.tsx`.",
                              expect_fs=file_content(scratch + "/ThemeContext.tsx", r"LocaleContext\s*=\s*createContext")),
                    challenge("loc-hook", "Append `export function useLocale() { return useContext(LocaleContext) }`.",
                              expect_fs=file_content(scratch + "/ThemeContext.tsx", r"function\s+useLocale\s*\(\s*\)")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-forms
# ---------------------------------------------------------------------------
def gen_react_forms() -> dict:
    scratch = "/home/student/react-forms"
    files = {
        "SignupForm.tsx": (
            "import { useState, type FormEvent } from \"react\"\n"
            "export function SignupForm() {\n"
            "    const [email, setEmail] = useState(\"\")\n"
            "    const [password, setPassword] = useState(\"\")\n"
            "    const [error, setError] = useState<string | null>(null)\n"
            "    function onSubmit(e: FormEvent) {\n"
            "        e.preventDefault()\n"
            "        if (!email.includes(\"@\")) { setError(\"bad email\"); return }\n"
            "        if (password.length < 8) { setError(\"password too short\"); return }\n"
            "        setError(null)\n"
            "        console.log(\"submit\", { email, password })\n"
            "    }\n"
            "    return (\n"
            "        <form onSubmit={onSubmit}>\n"
            "            <input value={email} onChange={e => setEmail(e.target.value)} />\n"
            "            <input type=\"password\" value={password} onChange={e => setPassword(e.target.value)} />\n"
            "            {error && <p>{error}</p>}\n"
            "            <button type=\"submit\">submit</button>\n"
            "        </form>\n"
            "    )\n"
            "}\n"
            "// TODO: extract a useForm hook\n"
        ),
    }
    return practice(
        intro=(
            "React forms are usually \"controlled\": state lives in `useState`, "
            "the JSX reads `value=` and writes via `onChange=`.  Inspect a "
            "signup form with two validation rules + error state."
        ),
        labs=[
            lab(
                "find-controlled-inputs",
                "🎛 Lab 1 · Find controlled inputs",
                "## Goal\nGrep `value=`, `onChange=`, `preventDefault`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fm-cd",       f"Move into the forms lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("fm-value",    "Find every `value={...}` JSX prop.",
                              expect_command=r"grep\s+.*value=\{.*SignupForm\.tsx"),
                    challenge("fm-onchange", "Find every `onChange={` JSX prop.",
                              expect_command=r"grep\s+.*onChange=\{.*SignupForm\.tsx"),
                    challenge("fm-prevent",  "Find the `preventDefault()` call.",
                              expect_command=r"grep\s+.*preventDefault\(\).*SignupForm\.tsx"),
                    challenge("fm-error",    "Find the conditional render of `error` (`{error && ...}`).",
                              expect_command=r"grep\s+.*\{error\s*&&.*SignupForm\.tsx"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-performance
# ---------------------------------------------------------------------------
def gen_react_performance() -> dict:
    scratch = "/home/student/react-perf"
    files = {
        "Heavy.tsx": (
            "import { memo, useMemo, useCallback, useState } from \"react\"\n"
            "function expensive(n: number): number {\n"
            "    let total = 0\n"
            "    for (let i = 0; i < n * 1000; i++) total += i\n"
            "    return total\n"
            "}\n"
            "export const HeavyRow = memo(function HeavyRow({ value }: { value: number }) {\n"
            "    return <li>{value}</li>\n"
            "})\n"
            "export function Heavy({ size }: { size: number }) {\n"
            "    const [tick, setTick] = useState(0)\n"
            "    const big = useMemo(() => expensive(size), [size])\n"
            "    const onClick = useCallback(() => setTick(t => t + 1), [])\n"
            "    return <button onClick={onClick}>{tick} · {big}</button>\n"
            "}\n"
            "// TODO: virtualise the list\n"
        ),
    }
    return practice(
        intro=(
            "Optimising React = avoiding unneeded re-renders.  Inspect a heavy "
            "component using `memo`, `useMemo`, `useCallback`, then identify the "
            "expensive function & the stable callback."
        ),
        labs=[
            lab(
                "find-optimisations",
                "🚀 Lab 1 · Find optimisations",
                "## Goal\nGrep every `memo`, `useMemo`, `useCallback`.\n\n**Commands:** `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pf-cd",     f"Move into the perf lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pf-memo",   "Find every `memo(` call.",
                              expect_command=r"grep\s+.*\bmemo\(.*Heavy\.tsx"),
                    challenge("pf-usememo","Find the `useMemo(` call.",
                              expect_command=r"grep\s+.*useMemo\(.*Heavy\.tsx"),
                    challenge("pf-usecb",  "Find the `useCallback(` call.",
                              expect_command=r"grep\s+.*useCallback\(.*Heavy\.tsx"),
                    challenge("pf-expensive","Find the `function expensive(` declaration.",
                              expect_command=r"grep\s+.*function\s+expensive\(.*Heavy\.tsx"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-router
# ---------------------------------------------------------------------------
def gen_react_router() -> dict:
    scratch = "/home/student/react-router"
    files = {
        "router.tsx": (
            "import { createBrowserRouter, RouterProvider, Outlet, Link, useNavigate, useParams } from \"react-router-dom\"\n"
            "function Root() { return <><nav><Link to=\"/\">home</Link> <Link to=\"/users\">users</Link></nav><Outlet /></> }\n"
            "function Home() { const nav = useNavigate(); return <button onClick={() => nav(\"/users/1\")}>go</button> }\n"
            "function UserDetail() { const { id } = useParams(); return <p>user {id}</p> }\n"
            "export const router = createBrowserRouter([\n"
            "    { path: \"/\", element: <Root />, children: [\n"
            "        { index: true, element: <Home /> },\n"
            "        { path: \"users\", element: <p>list</p> },\n"
            "        { path: \"users/:id\", element: <UserDetail /> },\n"
            "    ]},\n"
            "])\n"
            "// TODO: add a 404 route\n"
        ),
    }
    return practice(
        intro=(
            "React Router v6+ uses a data-router with nested routes, `<Outlet>`, "
            "`useNavigate`, `useParams`.  Walk through a small router setup and "
            "add a catch-all 404 route."
        ),
        labs=[
            lab(
                "find-routes",
                "🧭 Lab 1 · Find the routes",
                "## Goal\nGrep every route entry & router hook.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rr-cd",       f"Move into the router lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rr-create",   "Find the `createBrowserRouter(` call.",
                              expect_command=r"grep\s+.*createBrowserRouter\(.*router\.tsx"),
                    challenge("rr-path",     "Find every `path:` route entry.",
                              expect_command=r"grep\s+.*path:.*router\.tsx"),
                    challenge("rr-params",   "Find the dynamic `users/:id` route.",
                              expect_command=r"grep\s+.*users/:id.*router\.tsx"),
                    challenge("rr-useparams","Find the `useParams(` call.",
                              expect_command=r"grep\s+.*useParams\(.*router\.tsx"),
                ],
            ),
            lab(
                "add-404",
                "🛑 Lab 2 · Add a 404 route",
                "## Goal\nAppend `{ path: \"*\", element: <p>404</p> }` to the children array.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("a4-add","Append a comment containing a `path: \"*\"` 404 route to `router.tsx`.",
                              expect_fs=file_content(scratch + "/router.tsx", r"path:\s*[\"']\*[\"']")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# react-server-components
# ---------------------------------------------------------------------------
def gen_react_server_components() -> dict:
    scratch = "/home/student/react-rsc"
    files = {
        "page.tsx": (
            "// React Server Component (async, runs on server, no hooks)\n"
            "import { db } from \"./db\"\n"
            "export default async function Page() {\n"
            "    const users = await db.getUsers()\n"
            "    return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>\n"
            "}\n"
        ),
        "ClientButton.tsx": (
            "\"use client\"\n"
            "import { useState } from \"react\"\n"
            "export function ClientButton() {\n"
            "    const [n, setN] = useState(0)\n"
            "    return <button onClick={() => setN(c => c + 1)}>{n}</button>\n"
            "}\n"
            "// TODO: add a server action via \"use server\"\n"
        ),
        "db.ts": "export const db = { async getUsers() { return [{ id: 1, name: \"alice\" }] } }\n",
    }
    return practice(
        intro=(
            "React Server Components (RSC) render on the server, ship zero JS to "
            "the client, and can be `async`.  `\"use client\"` flips a file to a "
            "client component.  Inspect both kinds and add a `\"use server\"` "
            "action."
        ),
        labs=[
            lab(
                "find-directives",
                "🪪 Lab 1 · Find RSC directives",
                "## Goal\nGrep `\"use client\"` / `async` / hooks.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rsc-cd",       f"Move into the RSC lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rsc-useclient","Find the `\"use client\"` directive (recursive grep).",
                              expect_command=r"grep\s+-r\s+.*[\"']use\s+client[\"']"),
                    challenge("rsc-async",    "Find the `async function Page()` server component declaration.",
                              expect_command=r"grep\s+.*async\s+function\s+Page.*page\.tsx"),
                    challenge("rsc-await",    "Find every `await` call in `page.tsx`.",
                              expect_command=r"grep\s+.*\bawait\b.*page\.tsx"),
                ],
            ),
            lab(
                "add-server-action",
                "🔁 Lab 2 · Add a server action",
                "## Goal\nCreate a `actions.ts` with `\"use server\"`.\n\n**Commands:** `echo >`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sa-directive","Create `actions.ts` whose first line is `\"use server\"`.",
                              expect_fs=file_content(scratch + "/actions.ts", r"^[\"']use\s+server[\"']")),
                    challenge("sa-fn","Append `export async function createUser(name: string) {}` to `actions.ts`.",
                              expect_fs=file_content(scratch + "/actions.ts", r"export\s+async\s+function\s+createUser")),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "react-fundamentals":       gen_react_fundamentals,
    "react-hooks":              gen_react_hooks,
    "react-state-effects":      gen_react_state_effects,
    "react-rendering":          gen_react_rendering,
    "react-context":            gen_react_context,
    "react-forms":              gen_react_forms,
    "react-performance":        gen_react_performance,
    "react-router":             gen_react_router,
    "react-server-components":  gen_react_server_components,
}

