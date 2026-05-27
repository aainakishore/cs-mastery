"""Domain-specific practice generators for the `typescript/` folder.

8 topics; each grader uses the unix-simulator (grep / sed / cat / find on
seeded .ts / tsconfig.json / package.json) plus FS content predicates.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# ts-fundamentals
# ---------------------------------------------------------------------------
def gen_ts_fundamentals() -> dict:
    scratch = "/home/student/ts-fund"
    files = {
        "index.ts": (
            "// Top-level TypeScript module\n"
            "export const APP_NAME: string = \"demo\"\n"
            "export const MAX_USERS: number = 100\n"
            "export function greet(name: string): string {\n"
            "    return `hello ${name}`\n"
            "}\n"
            "// TODO: add an enum\n"
        ),
        "users.ts": (
            "import { greet } from \"./index\"\n"
            "const ids: number[] = [1, 2, 3]\n"
            "const names: string[] = ids.map(i => `user_${i}`)\n"
            "names.forEach(n => console.log(greet(n)))\n"
        ),
        "tsconfig.json": "{ \"compilerOptions\": { \"strict\": true, \"target\": \"ES2022\" } }\n",
    }
    return practice(
        intro=(
            "TypeScript adds compile-time type-checking to JavaScript.  Inspect a "
            "tiny seeded `.ts` codebase, find primitive annotations (`: string`, "
            "`: number`), array types, and exports — then add a missing enum."
        ),
        labs=[
            lab(
                "explore-ts",
                "📦 Lab 1 · Explore the TS codebase",
                "## Goal\nNavigate the seeded TypeScript files.\n\n"
                "**Commands:** `ls`, `cat`, `wc -l`, `find`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tf-cd",     f"Move into the TS scratch dir at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("tf-find-ts","Find every `.ts` file recursively.", expect_command=r"find\s+.*-name\s+[\"']?\*\.ts"),
                    challenge("tf-cat-index","Print `index.ts`.", expect_command=r"^cat\s+.*index\.ts"),
                    challenge("tf-wc-users","Count lines of `users.ts` (`wc -l`).", expect_command=r"wc\s+-l\s+.*users\.ts"),
                    challenge("tf-cat-tsconfig","Print `tsconfig.json` to view compiler options.", expect_command=r"^cat\s+.*tsconfig\.json"),
                ],
            ),
            lab(
                "find-annotations",
                "🏷 Lab 2 · Find type annotations & exports",
                "## Goal\nLocate every `: string` / `: number` / `export`.\n\n"
                "**Commands:** `grep`, `grep -n`, `grep -c`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("an-grep-string","Find every `: string` annotation in `index.ts`.",
                              expect_command=r"grep\s+.*:\s*string.*index\.ts"),
                    challenge("an-grep-number","Find every `: number` annotation in `index.ts`.",
                              expect_command=r"grep\s+.*:\s*number.*index\.ts"),
                    challenge("an-grep-arrow","Find every return-type arrow `=>` or `:.*=>` across `.ts` files (`grep -r`).",
                              expect_command=r"grep\s+-r\s+.*=>"),
                    challenge("an-count-export","COUNT every `export` keyword in `index.ts` (`grep -c`).",
                              expect_command=r"grep\s+-c\s+\bexport\b.*index\.ts"),
                    challenge("an-grep-import","Find every `import` statement in `users.ts`.",
                              expect_command=r"grep\s+.*\bimport\b.*users\.ts"),
                ],
            ),
            lab(
                "add-enum",
                "🎨 Lab 3 · Add an enum",
                "## Goal\nAppend a `Role` enum to `index.ts`.\n\n"
                "**Commands:** `echo >>`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ae-enum","Append `export enum Role { Admin, User, Guest }` to `index.ts`.",
                              expect_fs=file_content(scratch + "/index.ts", r"export\s+enum\s+Role\s*\{\s*Admin\s*,\s*User\s*,\s*Guest\s*\}")),
                    challenge("ae-verify","Confirm `Admin` and `User` both appear in `index.ts`.",
                              expect_fs=file_content(scratch + "/index.ts", r"Admin.*User", flags="s")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-interfaces-types
# ---------------------------------------------------------------------------
def gen_ts_interfaces_types() -> dict:
    scratch = "/home/student/ts-shapes"
    files = {
        "shapes.ts": (
            "export interface Circle { kind: \"circle\"; radius: number }\n"
            "export interface Square { kind: \"square\"; side: number }\n"
            "export type Shape = Circle | Square\n\n"
            "export function area(s: Shape): number {\n"
            "    switch (s.kind) {\n"
            "        case \"circle\": return Math.PI * s.radius ** 2\n"
            "        case \"square\": return s.side * s.side\n"
            "    }\n"
            "}\n"
            "// TODO: add a Triangle\n"
        ),
        "user.ts": (
            "export interface User { id: number; name: string; email?: string }\n"
            "export type UserId = User[\"id\"]\n"
            "// FIXME: add an extends-style admin\n"
        ),
    }
    return practice(
        intro=(
            "Interfaces describe object shapes; `type` aliases create unions, "
            "intersections, and primitives.  Walk through a tiny shape library "
            "and a user model, then extend each with a missing variant."
        ),
        labs=[
            lab(
                "inventory",
                "🔎 Lab 1 · Inventory interfaces & types",
                "## Goal\nFind every `interface` and `type` declaration.\n\n"
                "**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("it-cd",        f"Move into the interfaces lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("it-grep-iface","Find every `interface` declaration (recursive grep).",
                              expect_command=r"grep\s+-r\s+.*\binterface\b"),
                    challenge("it-grep-type", "Find every `type X =` alias (recursive grep).",
                              expect_command=r"grep\s+-r\s+.*\btype\s+\w+\s*="),
                    challenge("it-count-iface","COUNT interfaces in `shapes.ts`.",
                              expect_command=r"grep\s+-c\s+\binterface\b.*shapes\.ts"),
                    challenge("it-grep-union","Find every union type (`|`) usage in `shapes.ts`.",
                              expect_command=r"grep\s+.*\|.*shapes\.ts"),
                    challenge("it-grep-optional","Find every optional `?:` member.",
                              expect_command=r"grep\s+.*\?\s*:.*user\.ts"),
                ],
            ),
            lab(
                "extend-shapes",
                "📐 Lab 2 · Extend the discriminated union",
                "## Goal\nAdd a `Triangle` interface and join it into `Shape`.\n\n"
                "**Commands:** `echo >>`, `sed`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("es-triangle","Append `export interface Triangle { kind: \"triangle\"; base: number; height: number }` to `shapes.ts`.",
                              expect_fs=file_content(scratch + "/shapes.ts", r"interface\s+Triangle\s*\{[^}]*kind\s*:\s*[\"']triangle[\"']", flags="s")),
                    challenge("es-union","Append a new type alias `export type AnyShape = Circle | Square | Triangle` to `shapes.ts`.",
                              expect_fs=file_content(scratch + "/shapes.ts", r"type\s+AnyShape\s*=\s*Circle\s*\|\s*Square\s*\|\s*Triangle")),
                ],
            ),
            lab(
                "extends",
                "🪜 Lab 3 · Extend a User into an Admin",
                "## Goal\nAdd an `Admin extends User` interface.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ext-admin","Append `export interface Admin extends User { role: \"admin\" }` to `user.ts`.",
                              expect_fs=file_content(scratch + "/user.ts", r"interface\s+Admin\s+extends\s+User")),
                    challenge("ext-grep-extends","Confirm `extends` shows up in `user.ts` (`grep`).",
                              expect_command=r"grep\s+.*\bextends\b.*user\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-generics
# ---------------------------------------------------------------------------
def gen_ts_generics() -> dict:
    scratch = "/home/student/ts-generics"
    files = {
        "box.ts": (
            "export class Box<T> {\n"
            "    constructor(public value: T) {}\n"
            "    map<U>(fn: (v: T) => U): Box<U> {\n"
            "        return new Box(fn(this.value))\n"
            "    }\n"
            "}\n"
            "// TODO: add a Pair<K, V> class\n"
        ),
        "fns.ts": (
            "export function identity<T>(x: T): T {\n"
            "    return x\n"
            "}\n"
            "export function firstKey<K extends string, V>(m: Record<K, V>): K | undefined {\n"
            "    return Object.keys(m)[0] as K | undefined\n"
            "}\n"
        ),
    }
    return practice(
        intro=(
            "Generics make code reusable without losing type safety.  Inspect a "
            "small generic `Box<T>`, an `identity<T>`, and a constrained "
            "`firstKey<K extends string, V>` — then add a missing `Pair<K, V>`."
        ),
        labs=[
            lab(
                "find-type-params",
                "📦 Lab 1 · Find generic type parameters",
                "## Goal\nLocate every `<T>` / `<K, V>` / `extends`.\n\n"
                "**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("g-cd",        f"Move into the generics lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("g-grep-single","Find every single-letter generic `<T>` (recursive).",
                              expect_command=r"grep\s+-r\s+.*<[A-Z]>"),
                    challenge("g-grep-multi","Find every two-param generic `<K, V>` in `fns.ts`.",
                              expect_command=r"grep\s+.*<[A-Z],\s*[A-Z]>.*fns\.ts"),
                    challenge("g-grep-extends","Find every `extends` constraint in `fns.ts`.",
                              expect_command=r"grep\s+.*\bextends\b.*fns\.ts"),
                    challenge("g-count-generic","COUNT generic angle brackets `<` across files.",
                              expect_command=r"grep\s+-rc?\s+.*<[A-Z]"),
                ],
            ),
            lab(
                "add-pair",
                "🧩 Lab 2 · Add a `Pair<K, V>`",
                "## Goal\nAppend a 2-param generic class to `box.ts`.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("p-class","Append `export class Pair<K, V> { constructor(public k: K, public v: V) {} }` to `box.ts`.",
                              expect_fs=file_content(scratch + "/box.ts", r"class\s+Pair\s*<\s*K\s*,\s*V\s*>")),
                    challenge("p-grep-pair","Confirm `Pair<K, V>` appears in `box.ts`.",
                              expect_command=r"grep\s+.*Pair<K,\s*V>.*box\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-utility-types
# ---------------------------------------------------------------------------
def gen_ts_utility_types() -> dict:
    scratch = "/home/student/ts-util"
    files = {
        "user.ts": (
            "export interface User {\n"
            "    id: number\n"
            "    name: string\n"
            "    email: string\n"
            "    password: string\n"
            "}\n\n"
            "export type PublicUser = Omit<User, \"password\">\n"
            "export type UserPatch  = Partial<User>\n"
            "export type UserId     = Pick<User, \"id\">\n"
            "export type UserMap    = Record<number, User>\n"
            "// TODO: add a Readonly<User> alias\n"
        ),
    }
    return practice(
        intro=(
            "Utility types (`Partial`, `Pick`, `Omit`, `Record`, `Readonly`, "
            "`Required`) compose to reshape existing types.  Walk through a "
            "real `User` model that uses four of them and add the missing one."
        ),
        labs=[
            lab(
                "find-utility",
                "🛠 Lab 1 · Find utility-type usages",
                "## Goal\nGrep every utility type in `user.ts`.\n\n**Commands:** `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("u-cd",      f"Move into the utility-types lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("u-grep-omit","Find the `Omit<...>` usage.", expect_command=r"grep\s+.*\bOmit<.*user\.ts"),
                    challenge("u-grep-partial","Find the `Partial<...>` usage.", expect_command=r"grep\s+.*\bPartial<.*user\.ts"),
                    challenge("u-grep-pick","Find the `Pick<...>` usage.", expect_command=r"grep\s+.*\bPick<.*user\.ts"),
                    challenge("u-grep-record","Find the `Record<...>` usage.", expect_command=r"grep\s+.*\bRecord<.*user\.ts"),
                    challenge("u-count","COUNT every utility-type reference (look for any of Partial|Pick|Omit|Record).",
                              expect_command=r"grep\s+-E\s+.*\(Partial\|Pick\|Omit\|Record\).*user\.ts|grep\s+-Ec?\s+.*Partial.*user\.ts"),
                ],
            ),
            lab(
                "add-readonly",
                "🔒 Lab 2 · Add a `Readonly<User>` alias",
                "## Goal\nAppend the missing utility alias.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ar-readonly","Append `export type FrozenUser = Readonly<User>` to `user.ts`.",
                              expect_fs=file_content(scratch + "/user.ts", r"type\s+FrozenUser\s*=\s*Readonly\s*<\s*User\s*>")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-advanced-types
# ---------------------------------------------------------------------------
def gen_ts_advanced_types() -> dict:
    scratch = "/home/student/ts-adv"
    files = {
        "advanced.ts": (
            "// Conditional types, mapped types, template literal types\n"
            "export type IsString<T> = T extends string ? true : false\n"
            "export type NonNullableUser<T> = { [K in keyof T]: NonNullable<T[K]> }\n"
            "export type EventName<T extends string> = `on${Capitalize<T>}`\n"
            "// TODO: write a Flatten<T[]> conditional that pulls out the element type\n"
        ),
    }
    return practice(
        intro=(
            "Advanced TypeScript types — conditional, mapped, template literal — "
            "drive type-level programming.  Inspect a tiny library and add a "
            "`Flatten<T[]>` conditional that extracts the element type."
        ),
        labs=[
            lab(
                "advanced-grep",
                "🧬 Lab 1 · Find advanced type forms",
                "## Goal\nGrep conditional/mapped/template-literal forms.\n\n"
                "**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("av-cd",     f"Move into the advanced-types lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("av-grep-extends","Find every `extends` keyword (conditional types) in `advanced.ts`.",
                              expect_command=r"grep\s+.*\bextends\b.*advanced\.ts"),
                    challenge("av-grep-keyof","Find every `keyof` usage.",
                              expect_command=r"grep\s+.*\bkeyof\b.*advanced\.ts"),
                    challenge("av-grep-template","Find every template-literal type (backticks).",
                              expect_command=r"grep\s+.*`.*advanced\.ts"),
                ],
            ),
            lab(
                "add-flatten",
                "📤 Lab 2 · Add `Flatten<T[]>`",
                "## Goal\nWrite the conditional type that unwraps an array.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("af-flatten","Append `export type Flatten<T> = T extends Array<infer U> ? U : T` to `advanced.ts`.",
                              expect_fs=file_content(scratch + "/advanced.ts", r"type\s+Flatten\s*<\s*T\s*>\s*=\s*T\s+extends\s+Array<infer\s+U>\s*\?\s*U\s*:\s*T")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-decorators
# ---------------------------------------------------------------------------
def gen_ts_decorators() -> dict:
    scratch = "/home/student/ts-deco"
    files = {
        "service.ts": (
            "function log(target: any, key: string) {\n"
            "    console.log(`property ${key} declared`)\n"
            "}\n\n"
            "function Component(opts: { selector: string }) {\n"
            "    return function (cls: any) { cls.__selector = opts.selector }\n"
            "}\n\n"
            "@Component({ selector: \"app-root\" })\n"
            "export class AppService {\n"
            "    @log title: string = \"demo\"\n"
            "    @log version: string = \"1.0\"\n"
            "}\n"
            "// TODO: add an @Injectable decorator\n"
        ),
        "tsconfig.json": "{ \"compilerOptions\": { \"experimentalDecorators\": true, \"emitDecoratorMetadata\": true } }\n",
    }
    return practice(
        intro=(
            "Decorators (`@Component`, `@Injectable`, `@log`) are functions that "
            "attach metadata/behaviour at class declaration time.  Inspect a "
            "tiny Angular-style service and add a missing decorator."
        ),
        labs=[
            lab(
                "find-decorators",
                "🎀 Lab 1 · Find decorator usages",
                "## Goal\nLocate every `@Decorator` call.\n\n**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("dc-cd",       f"Move into the decorators lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("dc-grep-at",  "Find every `@` decorator in `service.ts`.",
                              expect_command=r"grep\s+.*@[A-Za-z].*service\.ts"),
                    challenge("dc-grep-component","Find the `@Component` decorator specifically.",
                              expect_command=r"grep\s+.*@Component.*service\.ts"),
                    challenge("dc-grep-log","Find every `@log` property decorator.",
                              expect_command=r"grep\s+.*@log.*service\.ts"),
                    challenge("dc-config", "Confirm `experimentalDecorators` is enabled in `tsconfig.json`.",
                              expect_command=r"grep\s+.*experimentalDecorators.*tsconfig\.json"),
                ],
            ),
            lab(
                "add-injectable",
                "💉 Lab 2 · Add an `@Injectable` decorator",
                "## Goal\nAppend the missing decorator + class.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("aj-decl","Append `function Injectable() { return function (cls: any) { cls.__injectable = true } }` to `service.ts`.",
                              expect_fs=file_content(scratch + "/service.ts", r"function\s+Injectable\s*\(\s*\)\s*\{")),
                    challenge("aj-apply","Append a `@Injectable()\\nexport class Logger {}` to `service.ts`.",
                              expect_fs=file_content(scratch + "/service.ts", r"@Injectable\s*\(\s*\)\s*\nexport\s+class\s+Logger")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-modules
# ---------------------------------------------------------------------------
def gen_ts_modules() -> dict:
    scratch = "/home/student/ts-modules"
    files = {
        "index.ts":  "export { greet } from \"./greet\"\nexport { add } from \"./math\"\nexport default { name: \"demo\" }\n",
        "greet.ts":  "export function greet(name: string): string { return `hello ${name}` }\n",
        "math.ts":   "export function add(a: number, b: number): number { return a + b }\nexport function sub(a: number, b: number): number { return a - b }\n",
        "package.json": "{\"name\": \"ts-modules-lab\",\"main\": \"index.ts\",\"type\": \"module\"}\n",
        "tsconfig.json": "{ \"compilerOptions\": { \"module\": \"esnext\", \"moduleResolution\": \"node\" } }\n",
    }
    return practice(
        intro=(
            "TypeScript modules use ES `import`/`export` syntax.  Inspect a tiny "
            "package that re-exports two modules from a barrel `index.ts`, plus "
            "its `package.json` and `tsconfig.json`."
        ),
        labs=[
            lab(
                "find-imports-exports",
                "🚪 Lab 1 · Find imports & exports",
                "## Goal\nGrep every `export` and `import` across files.\n\n**Commands:** `grep`, `grep -r`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("m-cd",        f"Move into the modules lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("m-grep-export","Find every `export` keyword across `.ts` files (recursive).",
                              expect_command=r"grep\s+-r\s+.*\bexport\b"),
                    challenge("m-grep-default","Find the `export default` line in `index.ts`.",
                              expect_command=r"grep\s+.*export\s+default.*index\.ts"),
                    challenge("m-grep-re-export","Find every `export\\s*\\{.*\\}\\s*from` re-export in `index.ts`.",
                              expect_command=r"grep\s+.*export\s*\{.*\}\s*from.*index\.ts"),
                    challenge("m-grep-pkg","Find the `\"type\"` field in `package.json`.",
                              expect_command=r"grep\s+.*\"type\".*package\.json"),
                    challenge("m-grep-tsconfig","Find the `module` setting in `tsconfig.json`.",
                              expect_command=r"grep\s+.*\"module\".*tsconfig\.json"),
                ],
            ),
            lab(
                "add-module",
                "➕ Lab 2 · Add a new module + re-export",
                "## Goal\nCreate `strings.ts` and wire it through `index.ts`.\n\n**Commands:** `echo >`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("am-create","Create `strings.ts` containing `export function shout(s: string): string { return s.toUpperCase() }`.",
                              expect_fs=file_content(scratch + "/strings.ts", r"export\s+function\s+shout")),
                    challenge("am-reexport","Append `export { shout } from \"./strings\"` to `index.ts`.",
                              expect_fs=file_content(scratch + "/index.ts", r"export\s*\{\s*shout\s*\}\s*from\s*[\"']\./strings[\"']")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# ts-tsconfig
# ---------------------------------------------------------------------------
def gen_ts_tsconfig() -> dict:
    scratch = "/home/student/ts-config"
    files = {
        "tsconfig.json": (
            "{\n"
            "  \"compilerOptions\": {\n"
            "    \"target\": \"ES2022\",\n"
            "    \"module\": \"esnext\",\n"
            "    \"strict\": true,\n"
            "    \"noImplicitAny\": true,\n"
            "    \"esModuleInterop\": true,\n"
            "    \"outDir\": \"./dist\"\n"
            "  },\n"
            "  \"include\": [\"src/**/*\"]\n"
            "}\n"
        ),
        "src/index.ts": "export const v: number = 1\n",
        "README.md": "# tsconfig drills\nTODO: add paths.\n",
    }
    return practice(
        intro=(
            "`tsconfig.json` drives the TypeScript compiler.  Inspect a strict "
            "config, find each toggle, tighten one more option, and add a "
            "`paths` alias."
        ),
        labs=[
            lab(
                "inspect-tsconfig",
                "⚙️ Lab 1 · Inspect tsconfig",
                "## Goal\nFind every compiler option.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tc-cd",      f"Move into the tsconfig lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("tc-cat",     "Print `tsconfig.json`.", expect_command=r"^cat\s+.*tsconfig\.json"),
                    challenge("tc-target",  "Find the `target` line.", expect_command=r"grep\s+.*\"target\".*tsconfig\.json"),
                    challenge("tc-strict",  "Find the `strict` toggle.", expect_command=r"grep\s+.*\"strict\".*tsconfig\.json"),
                    challenge("tc-out",     "Find the `outDir` setting.", expect_command=r"grep\s+.*\"outDir\".*tsconfig\.json"),
                ],
            ),
            lab(
                "tighten",
                "🔧 Lab 2 · Tighten the config & add paths",
                "## Goal\nAdd `noUncheckedIndexedAccess` and a `paths` alias.\n\n**Commands:** `echo >>`, `sed`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("tt-unchecked","Append a new file `tsconfig.tight.json` containing `noUncheckedIndexedAccess: true`.",
                              expect_fs=file_content(scratch + "/tsconfig.tight.json", r"noUncheckedIndexedAccess")),
                    challenge("tt-paths","Append a new file `paths.json` containing a `\"paths\"` map with `\"@/*\"`.",
                              expect_fs=file_content(scratch + "/paths.json", r"\"paths\"\s*:")),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "ts-fundamentals":     gen_ts_fundamentals,
    "ts-interfaces-types": gen_ts_interfaces_types,
    "ts-generics":         gen_ts_generics,
    "ts-utility-types":    gen_ts_utility_types,
    "ts-advanced-types":   gen_ts_advanced_types,
    "ts-decorators":       gen_ts_decorators,
    "ts-modules":          gen_ts_modules,
    "ts-tsconfig":         gen_ts_tsconfig,
}

