# toDo_app

## Phase 1 Architecture

- Phase 1 implementation is complete.
- Settings context provides the required defaults; completed tasks are hidden.
- Context-driven pagination and the initial responsive Mantine layout are implemented.
- Seven behavioral tests, lint, and production build pass locally and in GitHub Actions.
- Dependency review identified 18 moderate findings in development tooling; remediation is deferred.
- Difficulty sorting remains an unimplemented stretch goal.

### UML

```mermaid
flowchart TD
  Main["main.jsx"] --> Mantine["MantineProvider: component styling"]
  Mantine --> Provider["Context/Settings/Settings.jsx: SettingsProvider"]
  Provider --> App["App.jsx: functional component"]
  Provider --> Settings["SettingsContext: itemsPerPage = 3; showCompleted = false; sortBy = difficulty"]

  App --> Header["Components/Header/Header.jsx: Home navigation"]
  App --> Todo["Components/Todo/index.jsx: task state, pending count, addItem, toggleComplete"]
  App --> Footer["Components/Footer/Footer.jsx: footer"]

  Todo --> Form["Add-item form"]
  Form -->|"change and submit events"| Hook["hooks/form.js: useForm"]
  Hook -->|"submitted values call addItem"| Todo

  Todo -->|"items and onToggle props"| List["Components/List/List.jsx: task display and current page state"]
  Settings -.->|"useContext reads display settings"| List
  List --> Filter["Filter completed tasks first"]
  Filter --> Slice["Select current page: at most itemsPerPage tasks"]
  Slice --> Cards["Render visible tasks"]
  Cards -->|"completion click calls onToggle with task ID"| Todo

  List --> Pagination["Mantine Pagination: total pages from filtered task count"]
  Pagination -->|"page selection updates current page"| List
```

### Settings Context

`SettingsProvider` wraps `App` and supplies `itemsPerPage: 3`, `showCompleted: false`, and `sortBy: 'difficulty'`.  
`List` consumes `showCompleted` and `itemsPerPage` with `useContext`, filters completed tasks, and displays the selected page using Mantine `Pagination`.  
Completing the final task on a page keeps the selection valid.  
Task state and completion updates remain in `Todo`.

### Layout

`App` composes `Header`, `Todo`, and `Footer`.  
Mantine `Grid` places the form beside the task list on wider screens and stacks them on narrow screens.  
Mantine form controls use `useForm`; `List` renders task cards and pagination.  

### useForm

`useForm` initializes form state from default values.  
`handleChange` preserves text fields as strings and stores difficulty as a number.  
`handleSubmit` prevents page reload and passes a copy of the current values to `Todo.addItem`.

### Testing

Run `npm test -- --runInBand --coverage`.  
Jest and React Testing Library cover context defaults, task creation, difficulty selection, completion, pending counts, and pagination.  
Tests mount the application inside its providers and exercise child components.  
Latest local run: seven passing tests; 100% line coverage and 95.65% branch coverage for measured source.  
The browser entry point is excluded from coverage; `jest.config.cjs`.

### Continuous Integration

Pushes and pull requests trigger dependency installation, linting,
a production build, and Jest tests with coverage; `.github/workflows/test.yml`.  
Lint, production build, and seven behavioral tests passed for commit `1874322`; `.github/workflows/test.yml`.

### Dependency Review

`npm audit` reports 18 moderate findings through Jest and coverage dependencies, including `glob` and `minimatch`.  
Dependency remediation remains follow-up work; `package-lock.json`.  
No vulnerabilities reported with development dependencies omitted; `npm audit --omit=dev`.

### Phase 1 Submission Links

- [Pull request: Context settings](https://github.com/tonch-LIV/toDo_app/pull/1)
- [Assignment branch README](https://github.com/tonch-LIV/toDo_app/blob/context-settings/README.md)
- [GitHub Actions](https://github.com/tonch-LIV/toDo_app/actions)

## Phase 2 — Context Behaviors

Phase 2 implementation is complete; settings editing, the applied-settings summary, and local-storage persistence are implemented.  
All 14 behavioral tests, lint, and production build pass locally and in GitHub Actions.

### UML

```mermaid
flowchart TD
  Root["main.jsx"] --> Provider["SettingsProvider: settings and saveSettings"]
  Provider --> App["App: selected view"]
  App --> Header["Header: Home and Settings navigation"]
  Header -->|"select view"| App
  App --> Todo["Todo: stays mounted when hidden"]
  App --> Form["SettingsForm: editable draft"]
  Todo --> List["List: filtering and pagination"]

  Provider -.->|"settings"| List
  Provider -.->|"settings and saveSettings"| Form
  Form -->|"submit preferences"| Provider
  Provider -->|"JSON.stringify on save"| Storage["localStorage: todo-settings"]
  Storage -->|"JSON.parse in mount effect"| Provider
  Provider -.-> Summary["Updated Settings card"]
```

### Settings Behavior

`SettingsForm` edits draft preferences and applies them through `SettingsProvider.saveSettings`.  
The provider saves preferences under `todo-settings` and restores valid saved values on mount.  
`List` consumes the updated context for filtering and pagination.

### Phase 2 Testing

The combined suite contains 14 tests.  
Phase 2 checks cover draft versus applied preferences, local-storage save and restoration, completed-item visibility, page-size changes, navigation, and invalid saved preferences; `Todo.test.jsx`.

### Phase 2 Submission Links

- [Pull request: Context Methods](https://github.com/tonch-LIV/toDo_app/pull/2)
- [Assignment branch README](https://github.com/tonch-LIV/toDo_app/blob/context-methods/README.md)
- [GitHub Actions](https://github.com/tonch-LIV/toDo_app/actions)

## Phase 3 — Login and Authorization

Functional authentication is integrated with the todo application; `AuthProvider`, `Login`, `Auth`.  
Read, create, update, and delete capabilities control task access and actions; `Todo`, `TaskForm`, `List`.  
Simulated account registration is implemented; `accounts.js`, `AuthProvider`, `Login`.  
All 38 tests, lint, and production build pass locally and in GitHub Actions; `.github/workflows/test.yml`.

### UML

```mermaid
flowchart TD
  Main["src/main.jsx"] --> Provider["AuthProvider"]
  PracticeEntry["practice/main.jsx"] --> Provider
  Provider --> Practice["AuthPractice"]
  Provider --> Settings["SettingsProvider"]
  Settings --> App["App: selected view"]
  App --> Header["Header and Login"]
  App --> Todo["Todo: task state and guarded handlers"]
  App --> Preferences["SettingsForm: authenticated access"]

  Todo --> Create["Auth: create"]
  Create --> Form["TaskForm: form state"]
  Todo --> List["List: Auth read, filtering, pagination"]
  List --> Update["Auth: update"]
  List --> Delete["Auth: delete"]

  App --> Login["Login: sign-in and registration"]
  Login -->|"login / register"| Provider
  Header -->|"login / logout"| Provider
  Provider --> Accounts["accounts.js: simulated account registry"]
  Accounts <-->|"JSON records with password hashes"| Registry["localStorage: todo-accounts"]
  Provider -.->|"user, loggedIn, can"| Todo
  Provider -.->|"permissions"| List
  Provider <-->|"save, restore, remove token"| Cookie["Cookie: todo-auth"]
```

### Authentication Practice

Demonstration accounts exercise separate read, create, update, and delete capabilities; `demoUsers.js`.  
Browser verification covers invalid credentials, role visibility, cookie restoration, and logout; `auth-practice.html`.

### Todo Access

Task state remains in memory across navigation and account changes; `Todo`.  
Logout removes protected content and clears the add-item form; `Auth`, `TaskForm`.  
A full page reload clears task data; `Todo`.  
The existing 14 behavioral tests pass with an administrator session; `Todo.test.jsx`.  
The main layout uses an indigo theme, rounded panels, and permission-aware task controls; `main.jsx`, `App`, `Header`, `List`.

### Registration

New accounts receive read-only access and are logged in after registration; `AuthProvider.register`.  
Usernames are normalized and checked for duplicates; `createRegisteredAccount`.  
Registered accounts persist locally with bcrypt password hashes; `accounts.js`, `todo-accounts`.  
Cookie restoration and later login support registered accounts; `AuthProvider`, `Login`.  
Authentication remains a browser-local simulation; server-side account management is outside this lab implementation.

### Phase 3 Testing

Application tests mount real authentication and settings providers; `auth.test.jsx`.  
Behavioral coverage includes login failures, session restoration, logout, role permissions, deletion, registration, and invalid saved accounts; `auth.test.jsx`.  
Account validation covers password limits and duplicate registration; `accounts.test.js`.  
Tests retain real bcrypt hashing and mock UUID generation; `auth.test.jsx`, `accounts.test.js`.  
The combined suite contains 38 tests across three suites; `npm test -- --runInBand --coverage`.  
Latest local coverage: 95.45% lines, 94.61% branches, and 100% functions.

### Phase 3 Submission Links

- [Pull request: Login and authorization](https://github.com/tonch-LIV/toDo_app/pull/3)
- [Assignment branch README](https://github.com/tonch-LIV/toDo_app/blob/auth/README.md)
- [GitHub Actions](https://github.com/tonch-LIV/toDo_app/actions)

## Changelog

- replaced starter application files with class starter code; `src/`.
- installed `uuid` and  `sass`; `package.json`.
- disabled prop validation linting; `eslint.config.js`;
- confirmed starter application loads and adds a task; `npm run dev`;
- added display settings context and completed-task filtering; `SettingsProvider`, `List`.
- added three-task pagination and Mantine setup; `List`, `main.jsx`.
- added responsive layout, form controls, and task cards; `App`, `Header`, `Footer`, `Todo`, `List`.
- corrected task updates, pending counts, and form values; added behavioral tests; `Todo`, `useForm`, `Todo.test.jsx`.
- configured automated tests on pushes and pull requests; `.github/workflows/test.yml`.
- excluded generated coverage reports from linting; `eslint.config.js`.
- added lint and production build checks to CI; `.github/workflows/test.yml`.
- added editable preferences and local-storage persistence; `SettingsProvider`, `SettingsForm`, `Header`, `App`.
- added Phase 2 settings behavior tests; `Todo.test.jsx`.
- added functional login, cookie-backed sessions, and capability-based practice content; `AuthProvider`, `Login`, `Auth`, `auth-practice.html`.
- integrated authenticated task access, guarded mutations, deletion, and refreshed layout; `App`, `Header`, `Todo`, `TaskForm`, `List`.
- added simulated registration, persisted password hashes, and registered-account login; `accounts.js`, `AuthProvider`, `Login`.
- added automated authentication journeys, role checks, and account-validation tests; `auth.test.jsx`, `accounts.test.js`.
