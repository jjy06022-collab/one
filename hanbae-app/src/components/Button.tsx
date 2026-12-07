import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** light: 컬러 배경 위 흰 버튼 (온보딩) */
  variant?: 'primary' | 'secondary' | 'text' | 'light'
}

export default function Button({ variant = 'primary', className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`btn btn-${variant} ${className}`.trim()} {...rest} />
}
