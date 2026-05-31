export const metadata = {
  title: 'RAG Studio',
  description: 'A polished private AI workspace for chat and PDF knowledge.'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
