import type { Metadata } from 'next';
import { Bitter, Work_Sans } from 'next/font/google';
import './globals.css';

const bitter = Bitter({ subsets: ['latin'], variable: '--font-bitter' });
const workSans = Work_Sans({ subsets: ['latin'], variable: '--font-worksans' });

export const metadata: Metadata = {
  title: 'CloudKeeper Tuner | Azure Optimization',
  description: 'Automated Azure Cloud Recommendation Engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${bitter.variable} ${workSans.variable} font-sans antialiased text-slate-800 bg-white`}>
        {children}
      </body>
    </html>
  );
}
