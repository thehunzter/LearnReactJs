import type { Course } from "../AddCourse/NewCourseForm.tsx";

type MainContentProps = Course & {
  isSelected: boolean;
  onSelect: (id: string) => void;
};

export default function MainContent({
  id,
  image,
  name,
  instructor,
  level,
  learners,
  status,
  desc,
  isSelected,
  onSelect,
}: MainContentProps) {
  const statusClass = status.toLowerCase().replace(/\s+/g, "-");

  return (
    <li className={isSelected ? "selected" : undefined}>
      <button type="button" onClick={() => onSelect(id)} aria-pressed={isSelected}>
        <img src={image} alt={name} />
        <h2>{name}</h2>
        <p className="instructor">by {instructor}</p>
        <p className="meta">
          {level} · {learners.toLocaleString()} learners
        </p>
        <span className={`status ${statusClass}`}>{status}</span>
        <p>{desc}</p>
      </button>
    </li>
  );
}
