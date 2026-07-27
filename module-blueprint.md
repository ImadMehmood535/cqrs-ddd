# Module Blueprint — DDD + CQRS

This document is the **single source of truth** for how modules are built in this codebase.
Two reference implementations:

- **`book`** — the simplest module (single table, no relations). Follow it for any standalone entity.
- **`country` / `city`** — the parent-child reference (one-to-many, City is an entity of the
  Country aggregate). Follow it whenever an aggregate owns a child collection. See **§12**.

Every future module must replicate the matching reference exactly — same folders, same file
names, same responsibilities. Imports use **path aliases** (`@domain/…`, `@application/…`); see **§11**.

If a rule here conflicts with a habit, the rule wins. If something genuinely does not fit,
change this document first, then the code.

---

## 1. Layers and the dependency rule

Five layers. Dependencies point **inward and downward only**:

```
api  ->  application  ->  domain
              |
              +--------->  infrastructure  ->  domain
                                |
                             shared (usable by all)
```

| Layer | Owns | Must NOT contain |
|---|---|---|
| `api` | HTTP surface: controllers, filters, middleware, decorators | Business rules, DB access |
| `application` | Use cases: commands, queries, handlers, request/response DTOs | SQL, HTTP status codes, ORM calls |
| `domain` | Aggregates, entities, value objects, DB models, invariants | HTTP, `@nestjs/cqrs`, use-case logic |
| `infrastructure` | DB access, repositories, queries, external systems, contracts | Business rules |
| `shared` | Cross-cutting errors, helpers, constants | Module-specific logic |

**Hard rules**

1. `api` never touches a repository, query class, or aggregate — only buses and DTOs.
2. `application` never imports Sequelize or `@nestjs/swagger` decorators into a handler.
3. `domain` never imports from `application`, `api`, or `infrastructure`.
4. A controller method is **one line of dispatch** plus decorators. No `if`, no mapping.
5. All cross-layer wiring goes through `Symbol` DI tokens, never concrete classes.

---

## 2. The CQRS split

Every operation is either a **command** (changes state) or a **query** (reads state).
They do not share a path to the database.

| | Command side | Query side |
|---|---|---|
| Bus | `CommandBus` | `QueryBus` |
| Message | `<Action><Entity>Command` | `Get<Entity>Query` / `Get<Entity>sQuery` |
| Handler | `<Action><Entity>CommandHandler` | `Get<Entity>QueryHandler` |
| DI token | `<ENTITY>_REPOSITORY` | `<ENTITY>_QUERIES` |
| Contract | `I<Entity>Repository` | `I<Entity>Queries` |
| Implementation | `<Entity>Repository` | `<Entity>Queries` |
| Returns | Aggregate (`Book`) | Flat read model (`BookReadModel`) |
| Goes through aggregate? | **Yes** — invariants enforced | **No** — never constructs an aggregate |

**Why the split matters:** reads do not need invariants. Hydrating an aggregate just to
flatten it into a DTO is wasted work and drags the domain into a concern it does not own.
Queries use `raw: true` and select only the columns they return.

**A method must never appear on both sides.** `findById` lives on the query side only.
It returns to the repository *only* when a command needs to load an aggregate to mutate it
(e.g. a future `UpdateBookTitleCommand`), and then it returns an aggregate, not a DTO.

---

## 3. Current structure (reference implementation)

```
src/
├── main.ts                                   bootstrap + Swagger setup
├── app.module.ts                             root module: Config + Database + Api
│
├── api/
│   ├── ApiModule.ts                          registers controllers + global filter
│   ├── controllers/
│   │   ├── AppController.ts                  GET / health-greeting
│   │   └── BookController.ts                 book endpoints, dispatches to buses
│   └── filters/
│       └── DomainExceptionFilter.ts          DomainError -> 400, NotFoundError -> 404
│
├── application/
│   └── modules/
│       ├── app/
│       │   ├── AppApplicationModule.ts
│       │   └── AppService.ts
│       └── book/
│           ├── BookModule.ts                 imports CqrsModule + persistence, registers handlers
│           └── features/
│               ├── createbook/
│               │   ├── CreateBookRequest.ts          HTTP body DTO (Swagger)
│               │   ├── CreateBookCommand.ts          application message
│               │   ├── CreateBookCommandHandler.ts   use case
│               │   ├── CreateBookResponse.ts         output DTO
│               │   └── createBookValidator.ts        (empty — see §9)
│               ├── deletebook/
│               │   ├── DeleteBookCommand.ts
│               │   ├── DeleteBookCommandHandler.ts
│               │   └── DeleteBookResponse.ts
│               ├── getbook/
│               │   ├── GetBookQuery.ts
│               │   ├── GetBookQueryHandler.ts
│               │   └── GetBookResponse.ts
│               └── getbooks/
│                   ├── GetBooksQuery.ts
│                   ├── GetBooksQueryHandler.ts
│                   └── GetBooksResponse.ts
│
├── domain/
│   └── aggregates/
│       └── BookAggregate/
│           ├── Book.ts                       aggregate root, invariants
│           └── BookModel.ts                  Sequelize model (lives WITH the aggregate)
│
├── infrastructure/
│   ├── persistence/
│   │   ├── DatabaseModule.ts                 Sequelize root connection
│   │   └── BookPersistenceModule.ts          binds tokens -> implementations
│   ├── repositories/
│   │   ├── abstraction/
│   │   │   └── IBookRespository.ts           write contract + BOOK_REPOSITORY token
│   │   └── BookRepository.ts                 write implementation
│   └── queries/
│       ├── abstraction/
│       │   └── IBookQueries.ts               read contract + BOOK_QUERIES token + BookReadModel
│       └── BookQueries.ts                    read implementation
│
└── shared/
    └── errors/
        ├── DomainError.ts                    invariant violation -> 400
        └── NotFoundError.ts                  missing resource -> 404
```

---

## 4. File catalog — what each file is for

### 4.1 `api`

**`ApiModule.ts`** — Imports every application module, declares every controller, registers
`DomainExceptionFilter` as `APP_FILTER`. When you add a module, you add its import and its
controller here. This is the only place the HTTP surface is assembled.

**`controllers/<Entity>Controller.ts`** — Injects **only** `CommandBus` and `QueryBus`.
Each method: Swagger decorators, then construct the message, then `execute`. Nothing else.
Path params are parsed with `ParseIntPipe` so a non-numeric id fails before the handler runs.

```ts
@Post()
@ApiOperation({ summary: 'Create a book' })
@ApiResponse({ status: 201, type: CreateBookResponse })
@ApiResponse({ status: 400, description: 'Book title is missing or too long' })
createBook(@Body() request: CreateBookRequest): Promise<CreateBookResponse> {
  return this.commandBus.execute<CreateBookCommand, CreateBookResponse>(
    new CreateBookCommand(request.title),
  );
}
```

**`filters/DomainExceptionFilter.ts`** — The single translation point from domain language to
HTTP. `NotFoundError` -> 404, `DomainError` -> 400. Handlers throw domain errors and stay
ignorant of HTTP. Do not throw `HttpException` from a handler; add a shared error instead.

### 4.2 `application`

**`modules/<entity>/<Entity>Module.ts`** — Imports `CqrsModule` and the module's persistence
module. Registers all handlers as providers. Exports `CqrsModule` so the API layer can inject
the buses. Handlers are **not** exported — nothing should call them directly.

**`features/<featurename>/`** — One folder per use case, lowercase, no separators
(`createbook`, not `create-book`). A feature folder holds up to five files:

| File | Required | Purpose |
|---|---|---|
| `<Feature>Request.ts` | Only if the endpoint has a **body** | HTTP DTO carrying `@ApiProperty`. Not passed to the handler. |
| `<Feature>Command.ts` / `<Feature>Query.ts` | Always | Immutable message. `readonly` constructor params. Implements `ICommand` / `IQuery`. |
| `<Feature>CommandHandler.ts` / `<Feature>QueryHandler.ts` | Always | The use case. Decorated, implements the typed handler interface. |
| `<Feature>Response.ts` | Always | Output DTO with `@ApiProperty` and a static factory. |
| `<feature>Validator.ts` | Optional | See §9 — currently unused. |

**Why `Request` and `Command` are separate:** the request is shaped by HTTP and carries Swagger
metadata; the command is the application's own vocabulary. Keeping them apart means a command
can later be dispatched from a CLI, job, or test with no HTTP concepts attached.

**Response factories:** name the factory by what it consumes.
- `fromDomain(aggregate)` — command side, receives an aggregate.
- `from(readModel)` — query side, receives a flat read model.

Never give a response class a `fromDomain` on the query side; that would mean an aggregate
leaked into a read path.

### 4.3 `domain`

**`aggregates/<Entity>Aggregate/<Entity>.ts`** — The aggregate root. Rules:

- `private constructor` — construction only via factories.
- `static create(...)` for new instances; runs all invariants.
- `static rehydrate(id, ...)` for rebuilding from persisted state.
- Fields private with `_` prefix, exposed through getters.
- `id: number | null` — `null` until persisted.
- Every mutator validates and throws `DomainError`. Validation lives **here**, not in the
  controller or handler, so it holds no matter who calls it.

**`aggregates/<Entity>Aggregate/<Entity>Model.ts`** — The Sequelize model, kept **with** the
aggregate by deliberate project decision. Uses `title!: string` (definite assignment) and an
explicit `DataType`. Only the repository and query classes may import it.

> Note: `tsconfig.json` sets `"useDefineForClassFields": false`. This is required — with ES2022+
> class-field semantics, decorated model fields shadow Sequelize's prototype getters and every
> column reads back `undefined`. Do not change it.

### 4.4 `infrastructure`

**`persistence/DatabaseModule.ts`** — The Sequelize root connection, config-driven, with every
model listed. Add new models here or they will not sync.

**`persistence/<Entity>PersistenceModule.ts`** — Binds tokens to implementations and calls
`SequelizeModule.forFeature([...])`. Exports both tokens.

```ts
providers: [
  { provide: BOOK_REPOSITORY, useClass: BookRepository },
  { provide: BOOK_QUERIES, useClass: BookQueries },
],
exports: [BOOK_REPOSITORY, BOOK_QUERIES],
```

**`repositories/abstraction/I<Entity>Repository.ts`** — Write contract plus its `Symbol` token.
Write-only: `save`, `delete`, and later `findById` when a mutation needs the aggregate.
Never `findAll`.

**`repositories/<Entity>Repository.ts`** — Implements the write contract. `save` decides
insert vs update from `id === null`, and returns an aggregate via `rehydrate`.

**`queries/abstraction/I<Entity>Queries.ts`** — Read contract, its `Symbol` token, and the flat
`<Entity>ReadModel` interface. The read model is a plain interface, never a class, never an
aggregate.

**`queries/<Entity>Queries.ts`** — Implements the read contract with `attributes` + `raw: true`.
The `as unknown as Promise<...>` cast is expected: with `raw: true` Sequelize returns plain
objects while its types still claim model instances.

### 4.5 `shared`

**`errors/DomainError.ts`** — Invariant violation. Maps to 400.
**`errors/NotFoundError.ts`** — Missing resource. Maps to 404.
**`errors/ConflictError.ts`** — Duplicate / uniqueness violation. Maps to 409. Used for
cross-aggregate uniqueness (e.g. duplicate country name); see §12.

Each sets `this.name` so the filter can report `error` accurately. New cross-cutting error types
go here and get a branch in `DomainExceptionFilter`. The filter's `@Catch(...)` list and its
status mapping must both be updated when a new error type is added.

---

## 5. Request flow

**Command (write)**

```
POST /book
  -> BookController.createBook           (api)
  -> new CreateBookCommand(title)        (application message)
  -> CommandBus
  -> CreateBookCommandHandler.execute    (application)
  -> Book.create(title)                  (domain — invariants run here)
  -> IBookRepository.save                (infrastructure contract)
  -> BookRepository.save -> BookModel    (infrastructure impl)
  -> CreateBookResponse.fromDomain       (application)
```

**Query (read)**

```
GET /book/:id
  -> BookController.findOne              (api)
  -> new GetBookQuery(id)                (application message)
  -> QueryBus
  -> GetBookQueryHandler.execute         (application)
  -> IBookQueries.findById               (infrastructure contract)
  -> BookQueries.findById -> raw row     (infrastructure impl — no aggregate)
  -> GetBookResponse.from                (application)
```

**Errors**

```
Book.changeTitle throws DomainError   -> DomainExceptionFilter -> 400
Handler throws NotFoundError          -> DomainExceptionFilter -> 404
Handler throws ConflictError          -> DomainExceptionFilter -> 409
```

---

## 6. Adding a new module — exact steps

Example: an `Author` module with create, delete, get-one, get-all.

**Step 1 — Domain**
```
src/domain/aggregates/AuthorAggregate/Author.ts        private ctor, create, rehydrate, invariants
src/domain/aggregates/AuthorAggregate/AuthorModel.ts   @Table({ tableName: 'author' })
```

**Step 2 — Infrastructure contracts**
```
src/infrastructure/repositories/abstraction/IAuthorRepository.ts   AUTHOR_REPOSITORY + save/delete
src/infrastructure/queries/abstraction/IAuthorQueries.ts           AUTHOR_QUERIES + AuthorReadModel + findAll/findById
```

**Step 3 — Infrastructure implementations**
```
src/infrastructure/repositories/AuthorRepository.ts
src/infrastructure/queries/AuthorQueries.ts
src/infrastructure/persistence/AuthorPersistenceModule.ts
```

**Step 4 — Application features**
```
src/application/modules/author/features/createauthor/CreateAuthorRequest.ts
src/application/modules/author/features/createauthor/CreateAuthorCommand.ts
src/application/modules/author/features/createauthor/CreateAuthorCommandHandler.ts
src/application/modules/author/features/createauthor/CreateAuthorResponse.ts
src/application/modules/author/features/deleteauthor/DeleteAuthorCommand.ts
src/application/modules/author/features/deleteauthor/DeleteAuthorCommandHandler.ts
src/application/modules/author/features/deleteauthor/DeleteAuthorResponse.ts
src/application/modules/author/features/getauthor/GetAuthorQuery.ts
src/application/modules/author/features/getauthor/GetAuthorQueryHandler.ts
src/application/modules/author/features/getauthor/GetAuthorResponse.ts
src/application/modules/author/features/getauthors/GetAuthorsQuery.ts
src/application/modules/author/features/getauthors/GetAuthorsQueryHandler.ts
src/application/modules/author/features/getauthors/GetAuthorsResponse.ts
src/application/modules/author/AuthorModule.ts
```

**Step 5 — API**
```
src/api/controllers/AuthorController.ts
```

**Step 6 — Wire it up (easy to forget)**
1. Add `AuthorModel` to `models: [...]` in `DatabaseModule.ts`.
2. Add `AuthorModule` to `imports` in `ApiModule.ts`.
3. Add `AuthorController` to `controllers` in `ApiModule.ts`.
4. Register all four handlers in `AuthorModule` providers.
5. Export `CqrsModule` from `AuthorModule`.

**Step 7 — Verify**
```bash
npm run build        # must exit 0
npm run lint         # must be clean
# then exercise every endpoint, including 400 and 404 paths
```

---

## 7. Naming conventions

| Thing | Convention | Example |
|---|---|---|
| Aggregate folder | `<Entity>Aggregate` | `BookAggregate` |
| Feature folder | lowercase, no separators | `createbook`, `getbooks` |
| Command | `<Verb><Entity>Command` | `CreateBookCommand` |
| Query (one) | `Get<Entity>Query` | `GetBookQuery` |
| Query (many) | `Get<Entity>sQuery` | `GetBooksQuery` |
| Handler | message name + `Handler` | `CreateBookCommandHandler` |
| DI token | `SCREAMING_SNAKE` `Symbol` | `BOOK_REPOSITORY` |
| Contract | `I<Entity>Repository` / `I<Entity>Queries` | `IBookQueries` |
| Read model | `<Entity>ReadModel` | `BookReadModel` |
| Class files | `PascalCase.ts` | `BookRepository.ts` |

---

## 8. Review checklist

Before a module is considered done:

- [ ] Controller injects only `CommandBus` / `QueryBus`
- [ ] Every command handler goes through the aggregate; no direct model writes
- [ ] Every query handler uses `<ENTITY>_QUERIES`, never the repository
- [ ] No method appears on both the repository and the queries contract
- [ ] Read models are flat interfaces; no aggregate on any read path
- [ ] All invariants live in the aggregate, not in handlers or controllers
- [ ] Handlers throw `DomainError` / `NotFoundError`, never `HttpException`
- [ ] Every DTO field has `@ApiProperty`; list responses declare `type: [Item]`
- [ ] Tokens are `Symbol`s, bound in the persistence module
- [ ] Model registered in `DatabaseModule`, module + controller registered in `ApiModule`
- [ ] Cross-layer imports use path aliases (§11); no import contains `../`
- [ ] `npm run build` exits 0 and `npm run lint` is clean

**Parent-child modules only (§12):**

- [ ] Child entity has **no** repository, queries token, or persistence module of its own
- [ ] Child writes go through the root aggregate's methods (invariants run there)
- [ ] Eager-load `order` clauses use the string association alias (`'cities'`), not the model class
- [ ] Cross-aggregate uniqueness lives in the repository (`existsByName`), not the aggregate

---

## 9. Known deviations and open items

Recorded honestly so they are not copied by accident.

1. **`createBookValidator.ts` is an empty file (0 bytes).** It is imported by nothing. Either
   delete it, or define the validator convention and apply it to all four features. Until that
   is decided, **do not** create `<feature>Validator.ts` files in new modules.

2. **Filename typo: `IBookRespository.ts`** ("Respository"). The exported interface is spelled
   correctly (`IBookRepository`); only the filename is wrong. New modules should use
   `I<Entity>Repository.ts`. Rename the book one to match before this spreads.

3. **~~Redundant import paths.~~ RESOLVED.** Cross-layer imports now use path aliases
   (`@domain/…`, `@infrastructure/…`) — see §11. Same-folder imports stay relative (`./Sibling`).
   No import should contain `../` any more.

4. **No request-level validation.** `class-validator` / `ValidationPipe` are not installed.
   All validation is domain-side, so a non-string `title` reaches `Book.changeTitle` and
   produces a `TypeError` rather than a clean 400. Adding `ValidationPipe` would close this.

5. **Domain events are deliberately out of scope.** No `AggregateRoot`, `EventBus`, or
   `@EventsHandler`. Do not add them without an explicit decision.

6. **No tests.** There are no `*.spec.ts` files; `npm test` matches nothing. The checklist
   above is currently enforced by review and manual endpoint checks only.

7. **Older docs are stale.** `application.md` still describes a `Request/Response/Service`
   triad and `request-flow.md` omits the buses. This document supersedes both for module
   structure.

---

## 10. Sequelize `synchronize` and the database

`DatabaseModule` runs with `synchronize: true`, which creates and alters **tables** only.
It does not create the **database**. If the database is missing, boot fails with
`database "<name>" does not exist`. Create it once:

```bash
docker exec test-library-db psql -U postgres -c 'CREATE DATABASE library;'
```

`POSTGRES_DB` in `docker-compose.yml` only applies on first initialisation of the volume,
so dropping the database and restarting the container will not recreate it.

---

## 11. Path aliases (import convention)

Cross-layer imports use **path aliases**, never climbing relative paths. One alias per layer:

| Alias | Resolves to |
|---|---|
| `@api/*` | `src/api/*` |
| `@application/*` | `src/application/*` |
| `@domain/*` | `src/domain/*` |
| `@infrastructure/*` | `src/infrastructure/*` |
| `@shared/*` | `src/shared/*` |

```ts
// wrong
import { Country } from '../../../domain/aggregates/CountryAggregate/Country';
// right
import { Country } from '@domain/aggregates/CountryAggregate/Country';
```

**Rule:** if an import would contain `../`, it must use an alias instead. Same-folder imports
stay relative (`./CreateBookCommand`, `./abstraction/IBookQueries`) — they were never the problem.

**Where it is configured (three places, all required):**

1. **`tsconfig.json`** → `compilerOptions.paths` — makes the compiler and editor resolve aliases.
2. **`package.json` → `jest.moduleNameMapper`** — makes tests resolve them.
3. **`tsc-alias`** in the build — `"build": "nest build && tsc-alias"`. This is the non-obvious
   one: `nest build` (tsc) does **not** rewrite aliases in the emitted JS, so without `tsc-alias`
   the compiled `dist/` keeps `require("@domain/…")` and the app crashes at runtime with
   `Cannot find module`. `tsc-alias` rewrites them to real relative paths after compile.
   The watch scripts run `tsc-alias -w` alongside `nest start --watch` for the same reason.

Adding a new layer alias means updating all three. New modules add **no** config — they just
import via the existing aliases.

---

## 12. Parent-child aggregates (the `country` / `city` reference)

When one entity owns a collection of another (one-to-many), the owned entity is an **entity
inside the parent's aggregate**, not an aggregate of its own. This follows `domain.md`'s
Order/OrderItem rule. `country` (root) + `city` (child entity) is the reference.

### 12.1 The core rule

> The child has **no repository, no queries token, no persistence module, and no aggregate
> folder of its own.** It is reached only through the root. Every write to a child goes through
> a method on the root aggregate, so the root can enforce invariants across the whole collection.

What this buys you: the root owns rules like "no two cities with the same name in one country,"
and nothing can bypass them because there is no other way to write a city.

### 12.2 Structure

```
domain/aggregates/CountryAggregate/
  Country.ts        aggregate root — owns the city collection + invariants
  CityEntity.ts     child entity (suffix distinguishes it from CityModel)
  CountryModel.ts   parent Sequelize model — @HasMany(() => CityModel, { onDelete: 'CASCADE' })
  CityModel.ts      child Sequelize model — @ForeignKey + @BelongsTo, countryId column

infrastructure/
  repositories/abstraction/ICountryRepository.ts   ONE repository — incl. findAll() for child reads
  repositories/CountryRepository.ts
  queries/abstraction/ICountryQueries.ts           CountryReadModel (root reads only)
  queries/CountryQueries.ts                         eager root reads
  persistence/CountryPersistenceModule.ts           forFeature([CountryModel, CityModel])

application/modules/country/
  CountryModule.ts
  features/createcountry/    root command
  features/deletecountry/    root command
  features/addcity/          child command — goes through the root
  features/removecity/       child command — goes through the root
  features/getcountry/       root query (eager cities)
  features/getcountries/     root query (eager cities)
  features/getcities/        child-only read, loads aggregates via the repository — see 12.6

api/controllers/CountryController.ts   root + nested city routes + GET /country/cities
```

There is **no** `CityController`, no `ICityQueries`, no `CityQueries`. Everything city-related —
reads included — is owned by the country module. See 12.6 for the rule.

### 12.3 The aggregate root owns the collection

```ts
export class Country {
  private constructor(/* … */ private readonly _cities: CityEntity[]) {}

  get cities(): readonly CityEntity[] { return [...this._cities]; }   // copy — no external mutation

  addCity(name: string, imageUrl: string): CityEntity {
    const city = CityEntity.create(name, imageUrl);                   // child validates itself
    if (this.hasCityNamed(city.name)) {                               // ROOT enforces uniqueness
      throw new DomainError(`Country already has a city named "${city.name}".`);
    }
    this._cities.push(city);
    return city;
  }

  removeCity(cityId: number): void { /* throws NotFoundError if absent */ }
}
```

Each `Country` instance carries only its own cities (`this._cities`), so the uniqueness check is
scoped to that one country automatically. Child collections are exposed as a **readonly copy** so
callers cannot mutate them behind the root's back.

### 12.4 Models and the eager-load gotcha

Reads eager-load the children in one query (no N+1):

```ts
this.countryModel.findAll({
  attributes: ['id', 'name', 'imageUrl'],
  include: [{ model: CityModel, as: 'cities', attributes: ['id', 'name', 'imageUrl'] }],
  order: [['id', 'ASC'], ['cities', 'id', 'ASC']],   // string alias 'cities'
});
```

> **Gotcha (cost real debugging time):** in an `order` clause you must use the **string
> association alias** (`['cities', 'id', 'ASC']`). Passing the model class
> (`[CityModel, 'id', 'ASC']`) throws `Unable to find a valid association for model, 'CityModel'`
> under `sequelize-typescript`. The `include` accepts the class; `order` does not.

### 12.5 The repository — one per aggregate, each method single-purpose

There is exactly **one** repository for the aggregate. It does **not** use a generic
"diff the whole child collection" save. Instead:

| Method | Does one thing |
|---|---|
| `save(country)` | Upsert the **root row only** (parent columns) |
| `insertCity(countryId, city)` | Insert one child row, return it with its id |
| `removeCity(countryId, cityId)` | Delete one child row |
| `delete(id)` | Delete the parent — the DB FK `ON DELETE CASCADE` removes children |
| `findById(id)` | Load the full aggregate (eager children) for a write |
| `existsByName(name)` | Cross-aggregate uniqueness check — see 12.7 |

The child command handlers load the aggregate, mutate it (invariant runs), then persist the one
change:

```ts
// AddCityCommandHandler
const country = await this.repo.findById(command.countryId);   // load aggregate (cities included)
if (!country) throw new NotFoundError(`Country ${command.countryId} was not found.`);
const city = country.addCity(command.name, command.imageUrl);  // ROOT enforces duplicate rule -> 400
const saved = await this.repo.insertCity(command.countryId, city);
return AddCityResponse.from(command.countryId, saved);
```

**Why not one generic aggregate `save`?** A diff engine (insert new / update changed / delete
missing, wrapped in a transaction) was tried and removed — it was complex for no benefit, since
create carries no children and add/remove are single-row operations. Focused methods are simpler
and each still runs the aggregate's invariant first. If a use case ever needs a genuinely atomic
multi-row child change, wrap those specific writes in a `sequelize.transaction` in that one method
— do not resurrect the global diff.

**Cascade delete:** the child FK is created `ON DELETE CASCADE` (from `@HasMany(..., { onDelete:
'CASCADE' })`), so `delete` is a single parent `destroy`. Verify the constraint exists
(`confdeltype = 'c'`) before relying on it; if the table pre-dates the annotation, `synchronize`
will not add it.

### 12.6 Child-only reads go **through the aggregate** (`GET /country/cities`)

Sometimes you need a flat list of children across all parents ("all cities"). In this codebase
that read is served **by loading the Country aggregates and reading their `.cities`** — the child
is reached only through its root, for reads as well as writes.

> A child-only read is a feature under the **parent** module, whose handler loads **parent
> aggregates** from the repository and flattens their child collections. There is no
> `CityController`, no `ICityQueries`, no `CityQueries`, no `CityRepository`. The response is a
> flat list of children, each carrying the parent foreign key (`countryId`), built from the
> child **domain entities** (`fromDomain`).

Concretely, for "all cities":

- **Repository** — `ICountryRepository.findAll(): Promise<Country[]>` returns fully-hydrated
  aggregates (eager `cities`). Same repository as the write side; it is the gateway to the domain.
- **Handler** — `GetCitiesQueryHandler` injects `COUNTRY_REPOSITORY`, calls `findAll()`, then
  `countries.flatMap((c) => [...c.cities])` to get `CityEntity[]`.
- **Response** — `GetCitiesResponse.fromDomain(cities: CityEntity[])`; each `CityEntity` already
  carries `countryId` (see the `countryId` change in the entity), so the FK comes for free.
- **Route** — `GET /country/cities` on `CountryController`.

> **Deliberate deviation from textbook CQRS.** The general rule (§2, §8) is that query handlers
> use `<ENTITY>_QUERIES` and never the repository, because reads should not pay for aggregate
> hydration. This module **overrides that for child collections**: the project rule "a child is
> reachable only through its root" is treated as stronger than the read/write-path split. The
> cost is real — listing cities loads every country aggregate with its children — and is accepted
> because this is low-volume reference data. Root-level reads (`GET /country`, `GET /country/:id`)
> still go through `COUNTRY_QUERIES` (flat DTOs); only the **child-only** read routes through the
> aggregate. If a child read ever needs to scale, revisit this decision, not the whole rule.

> **Route ordering:** a static segment (`@Get('cities')`) **must** be declared **before** the
> param route (`@Get(':id')`) in the controller. Otherwise `/country/cities` is captured by
> `:id`, and `ParseIntPipe` rejects `"cities"` with a 400. Declaration order is match order.

**Why no `/city` controller or `CityQueries`:** a standalone `CityController` + `CityQueries`
makes City look like a top-level resource with its own infrastructure, which invites someone to
later bolt a `CityRepository` onto it and bypass the aggregate. Keeping every city concern —
reads included — inside the country module, routed through the root, makes the boundary
unmissable: **the only way to the child is through the parent.**

### 12.7 Cross-aggregate uniqueness (duplicate country name)

City uniqueness lives in the `Country` aggregate because one root owns all its cities. But
**country** is itself a root — no aggregate owns every country — so "country names are unique"
**cannot** live in an aggregate. It is enforced at the repository boundary:

```ts
// CreateCountryCommandHandler
const country = Country.create(command.name, command.imageUrl);       // validates shape
if (await this.repo.existsByName(country.name)) {                     // cross-aggregate rule
  throw new ConflictError(`Country "${country.name}" already exists.`); // -> 409
}
```

`existsByName` matches case-insensitively (`lower(name)`), consistent with the city rule.

> **Known limitation:** this is an application-level check with a time-of-check-to-time-of-use
> race — two simultaneous identical creates can both pass. Acceptable for low-write reference
> data. The airtight guarantee is a DB `UNIQUE (lower(name))` constraint (catch the violation →
> `ConflictError`). Not added here because `synchronize: true` will not alter an existing table
> and legacy duplicate rows would block the index. The same race applies to the in-aggregate city
> check under concurrency; a `UNIQUE (countryId, lower(name))` closes that one.

### 12.8 Parent-child checklist

- [ ] Child entity is `<Child>Entity.ts` inside `<Root>Aggregate/`; no aggregate folder of its own
- [ ] No `I<Child>Repository`, no `<Child>Repository`, no `<CHILD>_REPOSITORY` token
- [ ] All child writes route through root methods (`addCity`/`removeCity`); invariants run in the root
- [ ] Root exposes children as a readonly copy, never the live array
- [ ] Both models registered in the parent's `forFeature([...])` and in `DatabaseModule`
- [ ] `order` clauses use the string association alias, not the model class
- [ ] Repository methods are single-purpose (no global child-diff save)
- [ ] Cascade delete verified at the DB (`confdeltype = 'c'`) if `delete` relies on it
- [ ] Cross-aggregate uniqueness in the repository (`existsByName` + `ConflictError`), race documented
- [ ] Child-only reads (if any) load parent **aggregates** (`repository.findAll()`) and flatten
      `.cities` — no child controller/queries/token; response `fromDomain`, flat + parent FK (§12.6)
- [ ] Static routes (e.g. `@Get('cities')`) declared before param routes (`@Get(':id')`)
