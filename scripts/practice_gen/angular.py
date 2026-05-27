"""Domain-specific practice generators for the `angular/` folder.

9 topics; each lab uses the unix-simulator (grep / sed / cat / find on
seeded Angular .ts / .html / .json files) plus FS content predicates.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# Shared minimal Angular files used by most topics' Lab 1.
def _ng_base() -> dict[str, str]:
    return {
        "app.component.ts": (
            "import { Component } from '@angular/core'\n\n"
            "@Component({\n"
            "  selector: 'app-root',\n"
            "  standalone: true,\n"
            "  template: `<h1>{{ title }}</h1><app-counter />`,\n"
            "})\n"
            "export class AppComponent { title = 'demo' }\n"
        ),
        "main.ts": (
            "import { bootstrapApplication } from '@angular/platform-browser'\n"
            "import { AppComponent } from './app.component'\n"
            "import { provideRouter } from '@angular/router'\n"
            "import { routes } from './app.routes'\n\n"
            "bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] })\n"
        ),
        "package.json": "{\"name\":\"ng-lab\",\"dependencies\":{\"@angular/core\":\"^17\"}}\n",
    }


# ---------------------------------------------------------------------------
# angular-fundamentals
# ---------------------------------------------------------------------------
def gen_angular_fundamentals() -> dict:
    scratch = "/home/student/ng-fund"
    files = {
        **_ng_base(),
        "counter.component.ts": (
            "import { Component } from '@angular/core'\n\n"
            "@Component({\n"
            "  selector: 'app-counter',\n"
            "  standalone: true,\n"
            "  template: `<button (click)=\"inc()\">count: {{ n }}</button>`,\n"
            "})\n"
            "export class CounterComponent { n = 0; inc() { this.n++ } }\n"
        ),
    }
    return practice(
        intro=(
            "Angular's core ideas: components, decorators, templates, and the "
            "standalone bootstrap.  Inspect a tiny `<app-root>`+`<app-counter>` "
            "pair, find every `@Component` decorator and its `template`, and "
            "add a missing `<app-banner>` component."
        ),
        labs=[
            lab(
                "explore-app",
                "🅰️ Lab 1 · Explore the Angular project",
                "## Goal\nNavigate the seeded Angular files.\n\n**Commands:** `ls`, `cat`, `find`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("af-cd",   f"Move into the Angular fundamentals lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("af-find", "Find every component file (`*.component.ts`) recursively.",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.component\.ts"),
                    challenge("af-cat-app","Print `app.component.ts`.", expect_command=r"^cat\s+.*app\.component\.ts"),
                    challenge("af-cat-main","Print `main.ts` to see how the app bootstraps.", expect_command=r"^cat\s+.*main\.ts"),
                ],
            ),
            lab(
                "find-decorators-templates",
                "🎯 Lab 2 · Find decorators & inline templates",
                "## Goal\nGrep every `@Component` and its template.\n\n**Commands:** `grep`, `grep -r`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("dt-component","Find every `@Component(` decorator (recursive).",
                              expect_command=r"grep\s+-r\s+.*@Component\("),
                    challenge("dt-selector","Find every `selector:` line.",
                              expect_command=r"grep\s+-r\s+.*selector:"),
                    challenge("dt-template","Find every inline `template:` definition.",
                              expect_command=r"grep\s+-r\s+.*template:"),
                    challenge("dt-standalone","Find every `standalone: true` flag.",
                              expect_command=r"grep\s+-r\s+.*standalone:\s*true"),
                    challenge("dt-event","Find the click event-binding `(click)=` in counter.",
                              expect_command=r"grep\s+.*\(click\)=.*counter\.component\.ts"),
                ],
            ),
            lab(
                "add-banner",
                "🎉 Lab 3 · Add an `<app-banner>` component",
                "## Goal\nCreate a third standalone component.\n\n**Commands:** `echo >`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ab-create","Create `banner.component.ts` containing `@Component({ selector: 'app-banner', standalone: true, template: '<p>banner</p>' })`.",
                              expect_fs=file_content(scratch + "/banner.component.ts",
                                                    r"@Component\s*\(\s*\{[^}]*selector\s*:\s*[\"']app-banner[\"']", flags="s")),
                    challenge("ab-class","Confirm the new file exports a class.",
                              expect_fs=file_content(scratch + "/banner.component.ts", r"export\s+class\s+\w+Component")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-data-binding
# ---------------------------------------------------------------------------
def gen_angular_data_binding() -> dict:
    scratch = "/home/student/ng-binding"
    files = {
        **_ng_base(),
        "form.component.ts": (
            "import { Component } from '@angular/core'\n\n"
            "@Component({\n"
            "  selector: 'app-form',\n"
            "  standalone: true,\n"
            "  template: `\n"
            "    <h2>{{ title }}</h2>                                <!-- interpolation -->\n"
            "    <img [src]=\"avatarUrl\" />                          <!-- property -->\n"
            "    <button (click)=\"save()\" [disabled]=\"loading\">save</button>\n"
            "    <input [(ngModel)]=\"name\" />                      <!-- two-way -->\n"
            "  `,\n"
            "})\n"
            "export class FormComponent {\n"
            "  title = 'edit profile'\n"
            "  avatarUrl = '/u.png'\n"
            "  loading = false\n"
            "  name = ''\n"
            "  save() { this.loading = true }\n"
            "}\n"
        ),
    }
    return practice(
        intro=(
            "Angular has four binding flavours: interpolation `{{ x }}`, "
            "property `[prop]=`, event `(event)=`, and two-way `[(ngModel)]=`. "
            "Inspect a form that uses all four and find each idiom."
        ),
        labs=[
            lab(
                "find-bindings",
                "🔗 Lab 1 · Find each binding flavour",
                "## Goal\nGrep interpolation, property, event, two-way.\n\n**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("b-cd",       f"Move into the data-binding lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("b-interp",   "Find every interpolation `{{ ... }}` in `form.component.ts`.",
                              expect_command=r"grep\s+.*\{\{.*form\.component\.ts"),
                    challenge("b-prop",     "Find every property binding `[name]=` in `form.component.ts`.",
                              expect_command=r"grep\s+.*\[[a-zA-Z]+\]=.*form\.component\.ts"),
                    challenge("b-event",    "Find every event binding `(name)=`.",
                              expect_command=r"grep\s+.*\([a-zA-Z]+\)=.*form\.component\.ts"),
                    challenge("b-twoway",   "Find the two-way `[(ngModel)]` binding.",
                              expect_command=r"grep\s+.*\[\(ngModel\)\]=.*form\.component\.ts"),
                ],
            ),
            lab(
                "add-binding",
                "➕ Lab 2 · Add an `[hidden]` property binding",
                "## Goal\nAppend a `[hidden]=\"loading\"` attribute on the `<h2>` line.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ab-hidden","Append a NEW template snippet `<p [hidden]=\"loading\">saving...</p>` to `form.component.ts`.",
                              expect_fs=file_content(scratch + "/form.component.ts", r"\[hidden\]=[\"']loading[\"']")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-directives
# ---------------------------------------------------------------------------
def gen_angular_directives() -> dict:
    scratch = "/home/student/ng-directives"
    files = {
        **_ng_base(),
        "list.component.ts": (
            "import { Component } from '@angular/core'\n"
            "import { CommonModule } from '@angular/common'\n\n"
            "@Component({\n"
            "  selector: 'app-list',\n"
            "  standalone: true,\n"
            "  imports: [CommonModule],\n"
            "  template: `\n"
            "    <ul>\n"
            "      <li *ngFor=\"let it of items; let i = index\" [class.even]=\"i % 2 === 0\">\n"
            "        <span *ngIf=\"it.done; else todoTpl\">✓ {{ it.name }}</span>\n"
            "        <ng-template #todoTpl>· {{ it.name }}</ng-template>\n"
            "      </li>\n"
            "    </ul>\n"
            "    <div [ngSwitch]=\"status\">\n"
            "      <p *ngSwitchCase=\"'ok'\">OK</p>\n"
            "      <p *ngSwitchDefault>...</p>\n"
            "    </div>\n"
            "  `,\n"
            "})\n"
            "export class ListComponent {\n"
            "  items = [{ name: 'a', done: true }, { name: 'b', done: false }]\n"
            "  status: 'ok' | 'loading' = 'loading'\n"
            "}\n"
            "// TODO: add a custom *highlight directive\n"
        ),
    }
    return practice(
        intro=(
            "Structural directives (`*ngIf`, `*ngFor`, `*ngSwitch`) and "
            "attribute directives (`[class.x]`, `[ngClass]`) reshape the DOM. "
            "Inspect a list component using all four, then plan a custom one."
        ),
        labs=[
            lab(
                "find-directives",
                "🧱 Lab 1 · Find every directive",
                "## Goal\nGrep `*ngIf`/`*ngFor`/`*ngSwitch*`/`[class.x]`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("d-cd",      f"Move into the directives lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("d-ngfor",   "Find the `*ngFor` directive.",
                              expect_command=r"grep\s+.*\*ngFor.*list\.component\.ts"),
                    challenge("d-ngif",    "Find every `*ngIf` directive.",
                              expect_command=r"grep\s+.*\*ngIf.*list\.component\.ts"),
                    challenge("d-ngswitch","Find every `*ngSwitch` case.",
                              expect_command=r"grep\s+.*\*ngSwitch.*list\.component\.ts"),
                    challenge("d-class",   "Find the `[class.even]` attribute directive.",
                              expect_command=r"grep\s+.*\[class\.even\].*list\.component\.ts"),
                    challenge("d-template","Find every `<ng-template` declaration.",
                              expect_command=r"grep\s+.*<ng-template.*list\.component\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-forms
# ---------------------------------------------------------------------------
def gen_angular_forms() -> dict:
    scratch = "/home/student/ng-forms"
    files = {
        **_ng_base(),
        "signup.component.ts": (
            "import { Component } from '@angular/core'\n"
            "import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms'\n\n"
            "@Component({\n"
            "  selector: 'app-signup',\n"
            "  standalone: true,\n"
            "  imports: [ReactiveFormsModule],\n"
            "  template: `\n"
            "    <form [formGroup]=\"form\" (ngSubmit)=\"submit()\">\n"
            "      <input formControlName=\"email\" />\n"
            "      <input formControlName=\"password\" type=\"password\" />\n"
            "      <button [disabled]=\"form.invalid\">go</button>\n"
            "    </form>\n"
            "  `,\n"
            "})\n"
            "export class SignupComponent {\n"
            "  form: FormGroup\n"
            "  constructor(fb: FormBuilder) {\n"
            "    this.form = fb.group({\n"
            "      email:    ['', [Validators.required, Validators.email]],\n"
            "      password: ['', [Validators.required, Validators.minLength(8)]],\n"
            "    })\n"
            "  }\n"
            "  submit() { console.log(this.form.value) }\n"
            "}\n"
        ),
    }
    return practice(
        intro=(
            "Angular's Reactive Forms expose form state as Observables and "
            "compose validators declaratively.  Inspect a signup form with two "
            "required fields, find every validator, and locate the submit hook."
        ),
        labs=[
            lab(
                "find-reactive-form",
                "📝 Lab 1 · Anatomy of a reactive form",
                "## Goal\nFind `FormBuilder`, `formControlName`, `Validators.*`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ff-cd",         f"Move into the forms lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ff-formbuilder","Find the `FormBuilder` injection.",
                              expect_command=r"grep\s+.*FormBuilder.*signup\.component\.ts"),
                    challenge("ff-control",    "Find every `formControlName` usage.",
                              expect_command=r"grep\s+.*formControlName.*signup\.component\.ts"),
                    challenge("ff-validators", "Find every `Validators.` call.",
                              expect_command=r"grep\s+.*Validators\..*signup\.component\.ts"),
                    challenge("ff-submit",     "Find the `(ngSubmit)=` event binding.",
                              expect_command=r"grep\s+.*\(ngSubmit\)=.*signup\.component\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-services-di
# ---------------------------------------------------------------------------
def gen_angular_services_di() -> dict:
    scratch = "/home/student/ng-di"
    files = {
        **_ng_base(),
        "logger.service.ts": (
            "import { Injectable } from '@angular/core'\n\n"
            "@Injectable({ providedIn: 'root' })\n"
            "export class LoggerService {\n"
            "  log(msg: string) { console.log('[log]', msg) }\n"
            "}\n"
        ),
        "users.service.ts": (
            "import { Injectable, inject } from '@angular/core'\n"
            "import { LoggerService } from './logger.service'\n\n"
            "@Injectable({ providedIn: 'root' })\n"
            "export class UsersService {\n"
            "  private logger = inject(LoggerService)\n"
            "  getAll() { this.logger.log('getAll'); return [] }\n"
            "}\n"
            "// TODO: add an InjectionToken for API_URL\n"
        ),
    }
    return practice(
        intro=(
            "Angular DI is hierarchical: services are registered with "
            "`@Injectable({ providedIn: 'root' })` and consumed via constructor "
            "injection or the `inject()` function.  Inspect two services and "
            "their injection points."
        ),
        labs=[
            lab(
                "find-di",
                "💉 Lab 1 · Find @Injectable & inject()",
                "## Goal\nGrep DI markers across services.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("di-cd",         f"Move into the DI lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("di-injectable", "Find every `@Injectable` decorator (recursive).",
                              expect_command=r"grep\s+-r\s+.*@Injectable"),
                    challenge("di-root",       "Find every `providedIn: 'root'` (recursive).",
                              expect_command=r"grep\s+-r\s+.*providedIn:\s*[\"']root[\"']"),
                    challenge("di-inject",     "Find every `inject(` call.",
                              expect_command=r"grep\s+-r\s+.*inject\("),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-rxjs
# ---------------------------------------------------------------------------
def gen_angular_rxjs() -> dict:
    scratch = "/home/student/ng-rxjs"
    files = {
        **_ng_base(),
        "search.component.ts": (
            "import { Component, signal } from '@angular/core'\n"
            "import { Subject, debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs'\n\n"
            "@Component({\n"
            "  selector: 'app-search',\n"
            "  standalone: true,\n"
            "  template: `<input (input)=\"query$.next(($any($event).target).value)\"/>`,\n"
            "})\n"
            "export class SearchComponent {\n"
            "  query$ = new Subject<string>()\n"
            "  results = this.query$.pipe(\n"
            "    debounceTime(300),\n"
            "    distinctUntilChanged(),\n"
            "    switchMap(q => of([q + '!']))\n"
            "  )\n"
            "}\n"
            "// TODO: add a catchError\n"
        ),
    }
    return practice(
        intro=(
            "RxJS pipelines power Angular's async world.  Inspect a debounced "
            "search component using `Subject`, `debounceTime`, "
            "`distinctUntilChanged`, and `switchMap`."
        ),
        labs=[
            lab(
                "find-operators",
                "🌊 Lab 1 · Find RxJS operators",
                "## Goal\nGrep operator imports and pipe entries.\n\n**Commands:** `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rx-cd",        f"Move into the RxJS lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rx-import",    "Find the `from 'rxjs'` import line.",
                              expect_command=r"grep\s+.*from\s+[\"']rxjs[\"'].*search\.component\.ts"),
                    challenge("rx-subject",   "Find the `Subject` instance.",
                              expect_command=r"grep\s+.*new\s+Subject.*search\.component\.ts"),
                    challenge("rx-debounce",  "Find every `debounceTime(` call.",
                              expect_command=r"grep\s+.*debounceTime\(.*search\.component\.ts"),
                    challenge("rx-switchmap", "Find every `switchMap(` call.",
                              expect_command=r"grep\s+.*switchMap\(.*search\.component\.ts"),
                    challenge("rx-count-ops", "COUNT total operator-call sites with `grep -c \"(`.",
                              expect_command=r"grep\s+-c\s+.*search\.component\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-routing
# ---------------------------------------------------------------------------
def gen_angular_routing() -> dict:
    scratch = "/home/student/ng-router"
    files = {
        **_ng_base(),
        "app.routes.ts": (
            "import { Routes } from '@angular/router'\n"
            "import { HomeComponent } from './home.component'\n"
            "import { UserComponent } from './user.component'\n"
            "import { authGuard } from './auth.guard'\n\n"
            "export const routes: Routes = [\n"
            "  { path: '', component: HomeComponent },\n"
            "  { path: 'users/:id', component: UserComponent, canActivate: [authGuard] },\n"
            "  { path: 'lazy', loadComponent: () => import('./lazy.component').then(m => m.LazyComponent) },\n"
            "  { path: '**', redirectTo: '' },\n"
            "]\n"
        ),
        "auth.guard.ts": (
            "import { CanActivateFn } from '@angular/router'\n"
            "export const authGuard: CanActivateFn = () => true\n"
        ),
    }
    return practice(
        intro=(
            "Angular Router uses a flat `Routes` array with `path`, `component`, "
            "guards, and lazy loading.  Inspect a real route table and locate "
            "the guard + lazy entry."
        ),
        labs=[
            lab(
                "find-routes",
                "🧭 Lab 1 · Find the routes",
                "## Goal\nGrep every `path:`, guard, and lazy import.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("r-cd",       f"Move into the router lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("r-paths",    "Find every `path:` entry.",
                              expect_command=r"grep\s+.*path:.*app\.routes\.ts"),
                    challenge("r-guard",    "Find the `canActivate:` line.",
                              expect_command=r"grep\s+.*canActivate:.*app\.routes\.ts"),
                    challenge("r-lazy",     "Find the `loadComponent:` lazy entry.",
                              expect_command=r"grep\s+.*loadComponent:.*app\.routes\.ts"),
                    challenge("r-wildcard", "Find the `**` wildcard route.",
                              expect_command=r"grep\s+.*\*\*.*app\.routes\.ts"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-signals
# ---------------------------------------------------------------------------
def gen_angular_signals() -> dict:
    scratch = "/home/student/ng-signals"
    files = {
        **_ng_base(),
        "cart.component.ts": (
            "import { Component, signal, computed, effect } from '@angular/core'\n\n"
            "@Component({\n"
            "  selector: 'app-cart',\n"
            "  standalone: true,\n"
            "  template: `<p>{{ count() }} items · {{ total() }}</p>`,\n"
            "})\n"
            "export class CartComponent {\n"
            "  items = signal<number[]>([])\n"
            "  count = computed(() => this.items().length)\n"
            "  total = computed(() => this.items().reduce((a, b) => a + b, 0))\n"
            "  constructor() {\n"
            "    effect(() => console.log('items', this.items()))\n"
            "  }\n"
            "  add(price: number) { this.items.update(xs => [...xs, price]) }\n"
            "}\n"
            "// TODO: add a clear() that uses signal.set([])\n"
        ),
    }
    return practice(
        intro=(
            "Angular Signals are the modern reactive primitive: `signal()`, "
            "`computed()`, `effect()`.  Inspect a shopping cart that uses all "
            "three and add a `clear()` method using `signal.set([])`."
        ),
        labs=[
            lab(
                "find-signals",
                "📡 Lab 1 · Find signal/computed/effect",
                "## Goal\nGrep every signal API.\n\n**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("s-cd",       f"Move into the signals lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("s-signal",   "Find every `signal(` call.",
                              expect_command=r"grep\s+.*\bsignal\(.*cart\.component\.ts"),
                    challenge("s-computed", "Find every `computed(` call.",
                              expect_command=r"grep\s+.*\bcomputed\(.*cart\.component\.ts"),
                    challenge("s-effect",   "Find the `effect(` call.",
                              expect_command=r"grep\s+.*\beffect\(.*cart\.component\.ts"),
                    challenge("s-update",   "Find the `.update(` mutation.",
                              expect_command=r"grep\s+.*\.update\(.*cart\.component\.ts"),
                ],
            ),
            lab(
                "add-clear",
                "🧹 Lab 2 · Add a clear() using signal.set()",
                "## Goal\nAppend a `clear()` method.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("c-clear", "Append `clear() { this.items.set([]) }` to `cart.component.ts`.",
                              expect_fs=file_content(scratch + "/cart.component.ts", r"clear\(\s*\)\s*\{\s*this\.items\.set\(\s*\[\s*\]\s*\)")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# angular-standalone
# ---------------------------------------------------------------------------
def gen_angular_standalone() -> dict:
    scratch = "/home/student/ng-standalone"
    files = _ng_base()
    return practice(
        intro=(
            "Standalone components remove the need for NgModules.  Inspect the "
            "`bootstrapApplication` flow and find every `standalone: true`."
        ),
        labs=[
            lab(
                "find-standalone",
                "🚀 Lab 1 · Find the standalone bootstrap",
                "## Goal\nGrep `bootstrapApplication`, `standalone: true`, `provideRouter`.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("st-cd",       f"Move into the standalone lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("st-bootstrap","Find the `bootstrapApplication` call.",
                              expect_command=r"grep\s+.*bootstrapApplication.*main\.ts"),
                    challenge("st-standalone","Find every `standalone: true` (recursive).",
                              expect_command=r"grep\s+-r\s+.*standalone:\s*true"),
                    challenge("st-providers","Find the `providers:` array in `main.ts`.",
                              expect_command=r"grep\s+.*providers:.*main\.ts"),
                    challenge("st-routes",   "Find the `provideRouter` invocation.",
                              expect_command=r"grep\s+.*provideRouter.*main\.ts"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "angular-fundamentals":   gen_angular_fundamentals,
    "angular-data-binding":   gen_angular_data_binding,
    "angular-directives":     gen_angular_directives,
    "angular-forms":          gen_angular_forms,
    "angular-services-di":    gen_angular_services_di,
    "angular-rxjs":           gen_angular_rxjs,
    "angular-routing":        gen_angular_routing,
    "angular-signals":        gen_angular_signals,
    "angular-standalone":     gen_angular_standalone,
}

