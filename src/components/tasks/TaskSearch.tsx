interface TaskSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function TaskSearch({ searchTerm, onSearchChange }: TaskSearchProps) {
  return (
    <label className="block text-sm text-secondary">
      <span className="font-semibold">Search</span>
      <input
        type="search"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search by task title or ID"
        className="mt-2 w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-secondary shadow-sm outline-none transition focus:border-red-500 focus:ring-1 focus:ring-red-500/20"
      />
    </label>
  );
}
