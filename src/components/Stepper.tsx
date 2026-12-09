import { Check } from 'lucide-react';
import { keepFieldFocus } from '../lib/keepFocus';

interface StepperProps {
  steps: string[];
  current: number;
  onSelect: (index: number) => void;
}

type StepState = 'complete' | 'current' | 'upcoming';

const STATE_TEXT: Record<StepState, string> = {
  complete: 'completed',
  current: 'current step',
  upcoming: 'not started',
};

/** Inovix stepper: complete / current / upcoming states, never colour alone. */
export function Stepper({ steps, current, onSelect }: StepperProps) {
  return (
    <nav className="nav" aria-label="Application steps" onMouseDown={keepFieldFocus}>
      <ol className="stepper">
        {steps.map((label, i) => {
          const state: StepState = i < current ? 'complete' : i === current ? 'current' : 'upcoming';
          return (
            <li key={label} className={`stepper-item is-${state}`}>
              <button
                type="button"
                className={`nav-step ${state === 'complete' ? 'completed' : state === 'current' ? 'active' : ''}`}
                aria-current={state === 'current' ? 'step' : undefined}
                onClick={() => onSelect(i)}
              >
                <span className="step-dot" aria-hidden="true">
                  {state === 'complete' ? <Check className="icon-sm" strokeWidth={2.5} /> : i + 1}
                </span>
                <span className="step-label">{label}</span>
                <span className="sr-only">
                  Step {i + 1} of {steps.length}, {STATE_TEXT[state]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
