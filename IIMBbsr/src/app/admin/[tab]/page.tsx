import AdminPage from '../page';

export function generateStaticParams() {
  return [
    { tab: 'overview' },
    { tab: 'members' },
    { tab: 'events' },
    { tab: 'news' },
    { tab: 'inquiries' },
  ];
}

export default function AdminTabPage() {
  return <AdminPage />;
}
