import { Link } from 'react-router-dom'

export function MessagePage({ title, text }: { title: string; text: string }) {
  return (
    <div className="card">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/">На главную</Link>
    </div>
  )
}
