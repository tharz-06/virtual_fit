import './globals.css';
import ClientLayout from '../components/ClientLayout';
import Script from 'next/script';

export const metadata = {
  title: 'Freaky Tribes - AI Powered Fashion',
  description: 'Experience the future of fashion with AI-powered virtual try-on. Shop premium collections for Men, Women, and Kids.',
  keywords: 'fashion, e-commerce, AI try-on, virtual fitting, men, women, kids, clothing',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js" strategy="beforeInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" strategy="beforeInteractive" />
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}

