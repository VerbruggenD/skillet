type ServingsStepperProps = {
  baseServings: number;
  servings: number;
  onChange: (servings: number) => void;
  min?: number;
  max?: number;
};

export function ServingsStepper({
  baseServings,
  servings,
  onChange,
  min = 1,
  max = 20,
}: ServingsStepperProps) {
  const decrement = () => onChange(Math.max(min, servings - 1));
  const increment = () => onChange(Math.min(max, servings + 1));
  const base = baseServings > 0 ? baseServings : 1;

  return (
    <div className="servings-stepper">
      <span className="servings-stepper__label">
        Serves <strong>{servings}</strong>
      </span>
      <div className="servings-stepper__controls">
        <button
          className="servings-stepper__button"
          type="button"
          aria-label="Decrease servings"
          onClick={decrement}
          disabled={servings <= min}
        >
          −
        </button>
        <span>
          {servings === base ? "as written" : `${servings} of ${base}`}
        </span>
        <button
          className="servings-stepper__button"
          type="button"
          aria-label="Increase servings"
          onClick={increment}
          disabled={servings >= max}
        >
          +
        </button>
      </div>
    </div>
  );
}