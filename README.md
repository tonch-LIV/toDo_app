# toDo_app

## Phase 1 Architecture

- Implementation in progress.  
- Settings context and completed-task filtering are implemented.  
- Context-driven pagination and the initial responsive Mantine layout are implemented.
- Behavioral tests pass locally; CI, lint/build checks, and submission preparation remain pending.
- Difficulty sorting is optional.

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

Pushes and pull requests trigger dependency installation and Jest tests with coverage on GitHub Actions; `.github/workflows/test.yml`.  
First GitHub run pending verification.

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