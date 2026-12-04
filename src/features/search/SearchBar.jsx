import { useState } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";

function SearchBar({ value, onSearch, placeholder = "Search songs, podcasts, artists, albums..." }) {
  const [internalQuery, setInternalQuery] = useState("");
  const currentVal = value !== undefined ? value : internalQuery;

  function handleChange(event) {
    const val = event.target.value;
    if (value === undefined) setInternalQuery(val);
    onSearch?.(val);
  }

  function handleClear() {
    if (value === undefined) setInternalQuery("");
    onSearch?.("");
  }

  return (
    <div className="search-bar">
      <MagnifyingGlass size={18} className="search-bar-icon" />
      <input
        type="text"
        placeholder={placeholder}
        value={currentVal}
        onChange={handleChange}
        aria-label="Filter library"
      />

      {currentVal && (
        <button type="button" onClick={handleClear} aria-label="Clear filter">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;