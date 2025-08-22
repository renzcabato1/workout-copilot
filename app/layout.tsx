export const metadata = { title: 'Workout & Supplement Copilot' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{fontFamily:'system-ui, -apple-system, Segoe UI, Roboto', margin:0, padding:0, background:'#0b0c10', color:'#e5e7eb'}}>
        {children}
      </body>
    </html>
  );
}
