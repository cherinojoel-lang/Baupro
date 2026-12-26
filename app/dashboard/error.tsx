'use client'

export default function DashboardError({ error }: { error: Error & { digest?: string } }) {
  return (
    <div style={{ padding: 32 }}>
      <p style={{ color: 'red', fontWeight: 'bold' }}>Error: {error.message}</p>
      <p style={{ color: '#888', fontSize: 12 }}>Digest: {error.digest}</p>
      <pre style={{ color: '#aaa', fontSize: 11, marginTop: 8 }}>{error.stack}</pre>
    </div>
  )
}
