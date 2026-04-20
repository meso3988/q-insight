import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Q-Insight | مركز استشارات الجودة الذكي',
  description: 'منصة ذكاء الجودة للتجمعات الصحية - استشارات ذكية، مراجعة مدعومة بالذكاء الاصطناعي، تحليلات تنبؤية',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#0f172a',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Q-Insight',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="font-arabic antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
