import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

/** label + input + 오류 문구 */
export default function Field({ label, error, ...rest }: Props) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      />
      {error && (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  /** 단순 목록 */
  options?: readonly string[]
  /** 지역별처럼 묶인 목록 (optgroup) */
  groups?: readonly { label: string; options: readonly string[] }[]
  placeholder?: string
  error?: string
}

const renderOptions = (options: readonly string[]) =>
  options.map((o) => (
    <option key={o} value={o}>
      {o}
    </option>
  ))

/** label + 드롭다운 (직책·국적·항구 등) */
export function SelectField({ label, options = [], groups, placeholder, error, ...rest }: SelectProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {groups
          ? groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {renderOptions(g.options)}
              </optgroup>
            ))
          : renderOptions(options)}
      </select>
      {error && (
        <p className="field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
