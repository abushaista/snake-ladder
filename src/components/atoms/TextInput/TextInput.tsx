import type { InputHTMLAttributes } from 'react'

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
}

export function TextInput({
  hasError = false,
  className = '',
  ...rest
}: TextInputProps) {
  return (
    <input
      className={[
        'atom-input',
        hasError ? 'atom-input--error' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    />
  )
}
