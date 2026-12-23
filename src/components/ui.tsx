import type { ButtonHTMLAttributes, ReactNode } from 'react'

const BUTTON = {
  solid: 'bg-ink text-white border-ink hover:bg-[#2c2c2b] disabled:bg-[#8d8d8a] disabled:border-[#8d8d8a]',
  outline: 'bg-transparent text-ink border-[#bdbdb9] hover:border-ink',
}

export function Button({
  variant = 'solid', className = '', ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-2 border px-5 py-2 font-medium whitespace-nowrap transition-colors duration-200 ${BUTTON[variant]} ${className}`}
    />
  )
}

interface ChoiceProps<T extends string> {
  legend: ReactNode
  name: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label?: (value: T) => string
}

/** Radio group drawn as a row of boxes. */
export function Choice<T extends string>({ legend, name, options, value, onChange, label }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 items-center border border-line bg-white px-4 transition-colors duration-200 hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input type="radio" name={name} value={option} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
            {label ? label(option) : option}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="animate-rise flex flex-col items-start gap-4 border-t border-line py-14">
      <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
      <p className="max-w-[52ch] text-soft">{children}</p>
      {action}
    </div>
  )
}
