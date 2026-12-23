import React from "react";

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="rounded-2xl bg-mist p-4">
      <input
        id="search"
        name="search"
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Ej: Hunter x Hunter"
        className="w-full rounded-xl   bg-white px-4 py-3 text-ink  transition"
      />
    </div>
  );
};

export default SearchBar;
