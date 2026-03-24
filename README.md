# react-accessible-combobox

A WCAG 2.1 AA compliant combobox (autocomplete input + listbox) built with React and TypeScript. No dependencies beyond React itself.

## Features

- Full keyboard navigation: `ArrowDown/Up`, `Enter`, `Escape`, `Home`, `End`
- Correct ARIA roles: `combobox`, `listbox`, `option`
- `aria-activedescendant` tracks keyboard-focused option
- `aria-selected` on the currently selected option
- `aria-disabled` on disabled options
- `aria-expanded` reflects open/closed state
- Active option scrolls into view automatically
- Custom filter function support
- Generic-friendly: works with any string value

## Usage

```tsx
import { Combobox } from './src';

const options = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue' },
  { value: 'svelte', label: 'Svelte' },
];

function App() {
  const [selected, setSelected] = React.useState('');

  return (
    <Combobox
      label="Framework"
      options={options}
      value={selected}
      onChange={setSelected}
      placeholder="Search frameworks…"
    />
  );
}
```

## Custom filter

```tsx
<Combobox
  label="Country"
  options={countries}
  filterFn={(option, input) => option.label.startsWith(input)}
  onChange={setCountry}
/>
```

## Keyboard reference

| Key | Action |
|---|---|
| `ArrowDown` | Open list / move down |
| `ArrowUp` | Move up |
| `Enter` | Select focused option |
| `Escape` | Clear input, close list |
| `Home` | Jump to first option |
| `End` | Jump to last option |

## ARIA pattern

Follows the [ARIA Authoring Practices Guide — Combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
