import { Montserrat } from 'next/font/google';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { Analytics } from '@vercel/analytics/next';
import HolidayNotice from '@/components/holiday/HolidayNotice';
import { isOnHoliday, reopening } from '@/components/holiday/schedule';
import '../globals.css';

const montserrat = Montserrat({ variable: '--font-montserrat', subsets: ['latin'] });

export const metadata = {
  title: 'Imanis Cafeteria',
  icons: { icon: '/favicon.jpg' },
};

export default async function HolidayPage() {
  await connection();
  const now = Date.now();
  if (!isOnHoliday(now)) redirect('/');

  const locale = await getLocale();
  const { HolidayNotice: messages } = await getMessages();
  return (
    <html lang={locale}>
      <body className={`${montserrat.variable} antialiased`}>
        <NextIntlClientProvider locale={locale} messages={{ HolidayNotice: messages }}>
          <HolidayNotice remainingMs={reopening - now} />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
