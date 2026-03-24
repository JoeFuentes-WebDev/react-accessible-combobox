import React, {
  useState,
  useRef,
  useId,
  KeyboardEvent,
  ChangeEvent,
} from 'react';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label: string;
  disabled?: boolean;
  /** Filter function — defaults to case-insensitive label match */
  filterFn?: (option: ComboboxOption, inputValue: string) => boolean;
}

const defaultFilter = (option: ComboboxOption, inputValue: string) =>
  option.label.toLowerCase().includes(inputValue.toLowerCase());

/**
 * WCAG 2.1 AA compliant combobox (autocomplete input + listbox).
 *
 * Keyboard support:
 *   ArrowDown / ArrowUp  — move focus through options
 *   Enter                — select focused option
 *   Escape               — close listbox, clear input
 *   Home / End           — jump to first / last option
 *
 * ARIA:
 *   role="combobox"      — on the input wrapper
 *   aria-expanded        — reflects listbox open state
 *   aria-activedescendant — tracks keyboard-focused option
 *   role="listbox" / role="option" — on the dropdown and items
 *   aria-selected        — on the currently selected option
 *   aria-disabled        — on disabled options
 */
export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Search…',
  label,
  disabled = false,
  filterFn = defaultFilter,
}: ComboboxProps) {
  const id = useId();
  const inputId = `${id}-input`;
  const listboxId = `${id}-listbox`;

  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = options.filter((o) => filterFn(o, inputValue));

  function openList() {
    setIsOpen(true);
    setActiveIndex(-1);
  }

  function closeList() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function selectOption(option: ComboboxOption) {
    if (option.disabled) return;
    setInputValue(option.label);
    onChange?.(option.value);
    closeList();
    inputRef.current?.focus();
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    setInputValue(e.target.value);
    setActiveIndex(-1);
    if (e.target.value) {
      openList();
    } else {
      closeList();
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && e.key === 'ArrowDown') {
      openList();
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(filtered.length - 1);
        break;
      case 'Enter':
        if (activeIndex >= 0 && filtered[activeIndex]) {
          e.preventDefault();
          selectOption(filtered[activeIndex]);
        }
        break;
      case 'Escape':
        setInputValue('');
        onChange?.('');
        closeList();
        break;
    }
  }

  // Scroll active option into view
  React.useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const activeDescendant =
    activeIndex >= 0 && filtered[activeIndex]
      ? `${id}-option-${activeIndex}`
      : undefined;

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
      <label htmlFor={inputId} style={{ display: 'block', marginBottom: 4 }}>
        {label}
      </label>

      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-owns={listboxId}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={inputValue}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={activeDescendant}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue && openList()}
          onBlur={() => setTimeout(closeList, 150)}
          style={{
            width: '100%',
            padding: '8px 12px',
            fontSize: 14,
            borderRadius: 4,
            border: '1px solid #ccc',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {isOpen && filtered.length > 0 && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={label}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            maxHeight: 240,
            overflowY: 'auto',
            margin: 0,
            padding: 0,
            listStyle: 'none',
            border: '1px solid #ccc',
            borderTop: 'none',
            borderRadius: '0 0 4px 4px',
            background: '#fff',
            zIndex: 1000,
          }}
        >
          {filtered.map((option, index) => {
            const isActive = index === activeIndex;
            const isSelected = option.value === value;

            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled}
                onMouseDown={() => selectOption(option)}
                onMouseEnter={() => setActiveIndex(index)}
                style={{
                  padding: '8px 12px',
                  cursor: option.disabled ? 'not-allowed' : 'pointer',
                  background: isActive ? '#f0f0f0' : '#fff',
                  color: option.disabled ? '#aaa' : '#000',
                  fontWeight: isSelected ? 600 : 400,
                  fontSize: 14,
                }}
              >
                {option.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
