import { Link } from "react-router-dom";

interface RankedListProps {
  title: string;
  items: { id: string; name: string; detail: string }[];
  emptyMessage: string;
}

export function RankedList({ title, items, emptyMessage }: RankedListProps) {
  return (
    <section className="border-b border-hairline px-4 py-5 md:px-6">
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">{emptyMessage}</p>
      ) : (
        <ul className="mt-1 divide-y divide-hairline">
          {items.map(({ id, name, detail }) => (
            <li key={id}>
              <Link
                to={`/habits/${id}`}
                className="group flex min-h-12 items-center justify-between gap-4 py-2 text-sm"
              >
                <span className="min-w-0 break-words text-ink underline-offset-2 group-hover:underline">{name}</span>
                <span className="max-w-[55%] shrink-0 text-right text-ink-soft">{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
