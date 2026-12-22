'use client';

import * as XLSX from 'xlsx';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import {
  Lock,
  LogOut,
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Image as ImageIcon,
  Newspaper,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  MapPin,
  Users,
  FileCheck,
  FileSpreadsheet,
  Ticket,
  BarChart3,
  Search,
  Building2,
  ShieldCheck,
  Menu,
  Paperclip,
  Eye,
  Filter,
  RefreshCw,
  Download,
  ChevronRight,
  Clock,
  Sparkles,
  ArrowUpRight,
  ZoomIn,
  UploadCloud,
  FileText,
} from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';

// --- DATA INTERFACES ---
interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  designation?: string;
}

interface StatsData {
  totalMembers: number;
  cadreComposition: {
    lifeMembers: number;
    studentMembers: number;
    corporateMembers: number;
  };
  pendingApplications: number;
  totalDelegates: number;
  papersInReview: number;
  totalCirculars: number;
}

interface AuditLogItem {
  _id: string;
  adminName: string;
  action: string;
  targetEntity: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

interface MemberItem {
  _id: string;
  memberCode: string;
  name: string;
  category: string;
  organization: string;
  city: string;
  state?: string;
  status: 'Active' | 'Inactive';
}


interface ApplicationItem {
  _id: string;
  docketNo: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  designation: string;
  cadreSought: string;
  documentsUrl?: string;
  documentFileName?: string;
  documentFileType?: string;
  verificationStatus: string;
  remarks?: string;
  createdAt: string;
}

interface EventItem {
  _id: string;
  title: string;
  eventType: string;
  eventDate: string;
  time?: string;
  venue: string;
  description: string;
  bannerImage?: string;
  registrationUrl?: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
  isFeatured?: boolean;
}

interface RegistrationItem {
  _id: string;
  symposiumTitle: string;
  delegateName: string;
  email: string;
  phone?: string;
  institution: string;
  tier: string;
  feeAmount: number;
  mode: string;
  paymentStatus: string;
  badgeQrCode?: string;
  createdAt: string;
}

interface PaperItem {
  _id: string;
  paperTitle: string;
  track: string;
  authors: string[];
  correspondingAuthor: {
    name: string;
    email: string;
    institution?: string;
  };
  reviewStatus: string;
}

interface NewsItem {
  _id: string;
  circularNo?: string;
  title: string;
  category: string;
  summary: string;
  content?: string;
  attachmentPdfUrl?: string;
  publishedAt?: string;
  isPublished?: boolean;
}

interface GalleryItem {
  _id: string;
  title: string;
  category: string;
  imageUrl: string;
  description?: string;
}

interface ContactInquiryItem {
  _id: string;
  docketId: string;
  category: string;
  fullName: string;
  email: string;
  phone?: string;
  organization: string;
  subjectRef: string;
  messageBody: string;
  attachmentUrl?: string;
  attachmentFileName?: string;
  attachmentFileType?: string;
  status: string;
  createdAt: string;
}

type TabType =
  | 'overview'
  | 'members'
  | 'applications'
  | 'events'
  | 'news'
  | 'gallery'
  | 'inquiries';

const VALID_TABS: TabType[] = [
  'overview',
  'members',
  'applications',
  'events',
  'news',
  'gallery',
  'inquiries',
];

function resolveAdminTab(pathname: string, searchParams: URLSearchParams): TabType {
  if (pathname) {
    const segments = pathname.split('/').filter(Boolean);
    const lastSeg = segments[segments.length - 1];
    if (lastSeg && VALID_TABS.includes(lastSeg as TabType)) {
      return lastSeg as TabType;
    }
    const dotParts = pathname.split('.');
    if (dotParts.length > 1) {
      const dotSeg = dotParts[dotParts.length - 1];
      if (VALID_TABS.includes(dotSeg as TabType)) {
        return dotSeg as TabType;
      }
    }
  }
  const qTab = searchParams.get('tab') as TabType | null;
  if (qTab && VALID_TABS.includes(qTab)) {
    return qTab;
  }
  return 'overview';
}

function AdminPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [token, setTokenState] = useState<string | null>(null);
  const [adminUser, setAdminUserState] = useState<AdminUser | null>(null);
  useEffect(() => {
    const syncAuth = () => {
      try {
        const storedToken = localStorage.getItem('iimbbsr_admin_token');
        const storedUser = localStorage.getItem('iimbbsr_admin_user');
        setTokenState(storedToken || null);
        if (storedUser) {
          try {
            setAdminUserState(JSON.parse(storedUser));
          } catch {
            setAdminUserState(null);
          }
        } else {
          setAdminUserState(null);
        }
      } catch {
        setTokenState(null);
        setAdminUserState(null);
      }
    };

    const timer = setTimeout(() => {
      syncAuth();
    }, 0);

    window.addEventListener('storage', syncAuth);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const setToken = (t: string | null) => {
    setTokenState(t);
    try {
      if (t) localStorage.setItem('iimbbsr_admin_token', t);
      else localStorage.removeItem('iimbbsr_admin_token');
    } catch { }
  };

  const setAdminUser = (u: AdminUser | null) => {
    setAdminUserState(u);
    try {
      if (u) localStorage.setItem('iimbbsr_admin_user', JSON.stringify(u));
      else localStorage.removeItem('iimbbsr_admin_user');
    } catch { }
  };

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState<TabType>(() => resolveAdminTab(pathname, searchParams));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sync state if user navigates via browser history (back/forward) or direct URL change
  useEffect(() => {
    const resolved = resolveAdminTab(pathname, searchParams);
    setActiveTab(resolved);
  }, [pathname, searchParams]);

  const ADMIN_TABS: { id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'applications', label: 'Applications', icon: FileCheck },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'news', label: 'News & Circulars', icon: Newspaper },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'inquiries', label: 'Inquiries', icon: Mail },
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cadreFilter, setCadreFilter] = useState('all');

  const handleSwitchTab = (tabId: TabType) => {
    setActiveTab(tabId);
    setSearchQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setCadreFilter('all');
    setMobileSidebarOpen(false);
    const targetUrl = tabId === 'overview' ? '/admin' : `/admin/${tabId}`;
    router.push(targetUrl, { scroll: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Data Lists
  const [stats, setStats] = useState<StatsData | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [membersList, setMembersList] = useState<MemberItem[]>([]);
  const [applicationsList, setApplicationsList] = useState<ApplicationItem[]>([]);
  const [eventsList, setEventsList] = useState<EventItem[]>([]);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [galleryList, setGalleryList] = useState<GalleryItem[]>([]);
  const [inquiriesList, setInquiriesList] = useState<ContactInquiryItem[]>([]);

  // Detail View Pop-up Modal State
  type DetailViewModalData =
    | { type: 'audit'; data: AuditLogItem }
    | { type: 'member'; data: MemberItem }
    | { type: 'application'; data: ApplicationItem }
    | { type: 'news'; data: NewsItem }
    | { type: 'inquiry'; data: ContactInquiryItem }
    | { type: 'gallery'; data: GalleryItem }
    | null;

  const [viewDetailModal, setViewDetailModal] = useState<DetailViewModalData>(null);

  // Modals
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importPreview, setImportPreview] = useState<any[]>([]);
  const [importLoading, setImportLoading] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSpreadsheetFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportStatus(null);
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet);

      const parsedRows: any[] = [];
      rawJson.forEach((row) => {
        const memberCode = (
          row.memberCode ||
          row.membershipId ||
          row['Member Code'] ||
          row['Membership ID'] ||
          row['Roll No'] ||
          row['RollNo'] ||
          ''
        ).toString().trim();

        const name = (
          row.name ||
          row['Full Name'] ||
          row['Name'] ||
          row['Member Name'] ||
          ''
        ).toString().trim();

        if (memberCode && name) {
          parsedRows.push({
            memberCode: memberCode.toUpperCase(),
            name,
            category: (row.category || row['Category'] || 'Life Member').toString().trim(),
            organization: (row.organization || row['Organization'] || row['Institution'] || 'General').toString().trim(),
            designation: (row.designation || row['Designation'] || '').toString().trim(),
            email: (row.email || row['Email'] || '').toString().trim(),
            phone: (row.phone || row['Phone'] || row['Mobile'] || '').toString().trim(),
            city: (row.city || row['City'] || 'Bhubaneswar').toString().trim(),
            state: (row.state || row['State'] || 'Odisha').toString().trim(),
          });
        }
      });

      if (parsedRows.length === 0) {
        setImportStatus('Error: No valid member rows found. Ensure sheet has headers like "Membership ID" and "Full Name".');
      }
      setImportPreview(parsedRows);
    } catch (err: any) {
      setImportStatus('Failed to read Excel/CSV file: ' + err.message);
    }
  };

  const downloadSampleExcel = () => {
    const sampleData = [
      {
        'Membership ID': 'LM-901',
        'Full Name': 'Dr. Rajesh Mohapatra',
        'Category': 'Life Member',
        'Organization': 'CSIR-IMMT Bhubaneswar',
        'Designation': 'Senior Principal Scientist',
        'Email': 'rajesh@immt.res.in',
        'Phone': '9876543210',
        'City': 'Bhubaneswar',
        'State': 'Odisha',
      },
      {
        'Membership ID': 'AM-204',
        'Full Name': 'Er. Sunita Jena',
        'Category': 'Annual Member',
        'Organization': 'Tata Steel Kalinganagar',
        'Designation': 'Plant Metallurgist',
        'Email': 'sunita@tatasteel.com',
        'Phone': '9876543211',
        'City': 'Jajpur',
        'State': 'Odisha',
      },
      {
        'Membership ID': 'SM-105',
        'Full Name': 'Ananya Das',
        'Category': 'Student Member',
        'Organization': 'IIT Bhubaneswar',
        'Designation': 'Research Scholar',
        'Email': 'ananya@iitbbs.ac.in',
        'Phone': '9876543212',
        'City': 'Bhubaneswar',
        'State': 'Odisha',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Members');
    XLSX.writeFile(wb, 'IIM_Bhubaneswar_Members_Roster_Template.xlsx');
  };

  const handleExecuteImport = async () => {
    if (importPreview.length === 0) return;
    setImportLoading(true);
    setImportStatus(null);
    try {
      const res = await fetch('/api/members/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ members: importPreview }),
      });
      const json = await res.json();
      if (json.success) {
        setImportStatus(`Success: ${json.data.inserted} added, ${json.data.updated} updated.`);
        const mRes = await fetch('/api/members?limit=200');
        const mJson = await mRes.json();
        if (mJson.success) setMembersList(mJson.data || []);
        setTimeout(() => {
          setShowImportModal(false);
          setImportPreview([]);
          setImportStatus(null);
        }, 1500);
      } else {
        setImportStatus(`Error: ${json.error}`);
      }
    } catch (err: any) {
      setImportStatus(`Error: ${err.message}`);
    } finally {
      setImportLoading(false);
    }
  };
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState({
    memberCode: '',
    name: '',
    category: 'Life Member',
    organization: '',
    city: 'Bhubaneswar',
    state: 'Odisha',
    status: 'Active' as 'Active' | 'Inactive',
  });

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    eventType: 'National Symposium',
    eventDate: new Date().toISOString().split('T')[0],
    time: '09:30 AM - 05:30 PM IST',
    venue: 'CSIR-IMMT Auditorium, Bhubaneswar',
    description: '',
    bannerImage: '',
    status: 'Upcoming' as 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled',
  });

  const [showNewsModal, setShowNewsModal] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [uploadingNewsFile, setUploadingNewsFile] = useState(false);
  const [newsUploadError, setNewsUploadError] = useState<string | null>(null);
  const [newsUploadedFileName, setNewsUploadedFileName] = useState<string | null>(null);
  const [newsForm, setNewsForm] = useState({
    circularNo: 'CIR-2026/05',
    title: '',
    category: 'Circular',
    summary: '',
    content: '',
    attachmentPdfUrl: '',
    isPublished: true,
  });

  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Symposium',
    imageUrl: '',
    description: '',
  });

  // Fetch data on activeTab or token changes
  useEffect(() => {
    if (!token) return;

    async function loadData() {
      setLoadingData(true);
      setSearchQuery('');
      try {
        // Fetch stats if not already loaded to power dynamic badge indicators
        if (!stats) {
          fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
            .then((r) => r.json())
            .then((j) => {
              if (j.success && j.data?.stats) setStats(j.data.stats);
            })
            .catch(() => {});
        }

        if (activeTab === 'overview') {
          const [statsRes, auditRes] = await Promise.all([
            fetch('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/admin/audit-logs', { headers: { Authorization: `Bearer ${token}` } }),
          ]);
          if (statsRes.status === 401 || auditRes.status === 401) {
            handleLogout();
            return;
          }
          const statsJson = await statsRes.json();
          const auditJson = await auditRes.json();
          if (statsJson.success) setStats(statsJson.data?.stats || null);
          if (auditJson.success) setAuditLogs(auditJson.data || []);
        } else if (activeTab === 'members') {
          const res = await fetch('/api/members?limit=200');
          const json = await res.json();
          if (json.success) setMembersList(json.data || []);

        } else if (activeTab === 'applications') {
          const res = await fetch('/api/membership-applications', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.status === 401) {
            handleLogout();
            return;
          }
          const json = await res.json();
          if (json.success) setApplicationsList(json.data || []);
        } else if (activeTab === 'events') {
          const res = await fetch('/api/events');
          const json = await res.json();
          if (json.success) setEventsList(json.data || []);
        } else if (activeTab === 'news') {
          const res = await fetch('/api/news');
          const json = await res.json();
          if (json.success) setNewsList(json.data || []);
        } else if (activeTab === 'gallery') {
          const res = await fetch('/api/gallery');
          const json = await res.json();
          if (json.success) setGalleryList(json.data || []);
        } else if (activeTab === 'inquiries') {
          const res = await fetch('/api/contact', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.status === 401) {
            handleLogout();
            return;
          }
          const json = await res.json();
          if (json.success) setInquiriesList(json.data || []);
        }
      } catch (err) {
        console.error('Failed to load tab data:', err);
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, [token, activeTab]);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Login handler
  const handleLogin = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    setLoginError(null);
    setLoginLoading(true);

    const emailEl = typeof document !== 'undefined' ? (document.getElementById('loginEmail') as HTMLInputElement | null) : null;
    const passEl = typeof document !== 'undefined' ? (document.getElementById('loginPassword') as HTMLInputElement | null) : null;
    const effectiveEmail = (loginEmail || emailEl?.value || '').trim();
    const effectivePassword = loginPassword || passEl?.value || '';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: effectiveEmail, password: effectivePassword }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Invalid email or password.');

      const receivedToken = json.data.token;
      const userObj = json.data.admin;

      localStorage.setItem('iimbbsr_admin_token', receivedToken);
      localStorage.setItem('iimbbsr_admin_user', JSON.stringify(userObj));
      setToken(receivedToken);
      setAdminUser(userObj);
      showNotification('success', `Welcome back, ${userObj.name}!`);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('iimbbsr_admin_token');
    localStorage.removeItem('iimbbsr_admin_user');
    setToken(null);
    setAdminUser(null);
    showNotification('success', 'Logged out successfully.');
  };

  // --- CRUD: MEMBERS ---
  const handleOpenMemberModal = (item?: MemberItem) => {
    if (item) {
      setEditingMemberId(item._id);
      setMemberForm({
        memberCode: item.memberCode,
        name: item.name,
        category: item.category,
        organization: item.organization,
        city: item.city,
        state: item.state || 'Odisha',
        status: item.status,
      });
    } else {
      setEditingMemberId(null);
      setMemberForm({
        memberCode: `LM-${Math.floor(10000 + Math.random() * 90000)}`,
        name: '',
        category: 'Life Member',
        organization: '',
        city: 'Bhubaneswar',
        state: 'Odisha',
        status: 'Active',
      });
    }
    setShowMemberModal(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingMemberId ? `/api/members/${editingMemberId}` : '/api/members';
      const method = editingMemberId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(memberForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save member.');

      showNotification('success', editingMemberId ? 'Member details updated.' : 'New Member enrolled!');
      setShowMemberModal(false);
      const updated = await fetch('/api/members?limit=200').then((r) => r.json());
      if (updated.success) setMembersList(updated.data || []);
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Error saving member.');
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete member "${name}"?`)) return;
    try {
      const res = await fetch(`/api/members/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Delete failed');
      showNotification('success', 'Member record removed.');
      setMembersList((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  // --- CRUD: APPLICATIONS STATUS ---
  const handleUpdateAppStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/membership-applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ verificationStatus: newStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to update status');
      showNotification('success', `Application status updated to "${newStatus}".`);
      setApplicationsList((prev) =>
        prev.map((app) => (app._id === id ? { ...app, verificationStatus: newStatus } : app))
      );
      setViewDetailModal((current) =>
        current && current.type === 'application' && current.data._id === id
          ? { ...current, data: { ...current.data, verificationStatus: newStatus } }
          : current
      );
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Status update failed.');
    }
  };

  // --- CRUD: EVENTS ---
  const handleOpenEventModal = (item?: EventItem) => {
    if (item) {
      setEditingEventId(item._id);
      setEventForm({
        title: item.title,
        eventType: item.eventType,
        eventDate: item.eventDate ? new Date(item.eventDate).toISOString().split('T')[0] : '',
        time: item.time || '09:30 AM - 05:30 PM IST',
        venue: item.venue,
        description: item.description,
        bannerImage: item.bannerImage || '',
        status: item.status,
      });
    } else {
      setEditingEventId(null);
      setEventForm({
        title: '',
        eventType: 'National Symposium',
        eventDate: new Date().toISOString().split('T')[0],
        time: '09:30 AM - 05:30 PM IST',
        venue: 'CSIR-IMMT Auditorium, Bhubaneswar',
        description: '',
        bannerImage: '',
        status: 'Upcoming',
      });
    }
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingEventId ? `/api/events/${editingEventId}` : '/api/events';
      const method = editingEventId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(eventForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save event.');
      showNotification('success', editingEventId ? 'Event updated!' : 'New Event published!');
      setShowEventModal(false);
      const updated = await fetch('/api/events').then((r) => r.json());
      if (updated.success) setEventsList(updated.data || []);
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to cancel and delete "${title}"?`)) return;
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to delete event.');
      showNotification('success', 'Event removed.');
      setEventsList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- CRUD: NEWS & CIRCULARS ---
  const handleOpenNewsModal = (item?: NewsItem) => {
    setNewsUploadError(null);
    setNewsUploadedFileName(null);
    setUploadingNewsFile(false);
    if (item) {
      setEditingNewsId(item._id);
      setNewsForm({
        circularNo: item.circularNo || '',
        title: item.title,
        category: item.category,
        summary: item.summary,
        content: item.content || '',
        attachmentPdfUrl: item.attachmentPdfUrl || '',
        isPublished: item.isPublished !== false,
      });
    } else {
      setEditingNewsId(null);
      setNewsForm({
        circularNo: `CIR-2026/0${newsList.length + 1}`,
        title: '',
        category: 'Circular',
        summary: '',
        content: '',
        attachmentPdfUrl: '',
        isPublished: true,
      });
    }
    setShowNewsModal(true);
  };

  const handleNewsFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setNewsUploadError('File size cannot exceed 15MB.');
      e.target.value = '';
      return;
    }

    setNewsUploadError(null);
    setUploadingNewsFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', '/circulars');

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.url) {
        throw new Error(json.error || 'Failed to upload attachment.');
      }

      setNewsForm((prev) => ({ ...prev, attachmentPdfUrl: json.data.url }));
      setNewsUploadedFileName(file.name);
      showNotification('success', `File "${file.name}" uploaded successfully.`);
    } catch (err) {
      setNewsUploadError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploadingNewsFile(false);
      e.target.value = '';
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingNewsId ? `/api/news/${editingNewsId}` : '/api/news';
      const method = editingNewsId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newsForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save circular.');
      showNotification('success', editingNewsId ? 'Circular updated.' : 'Circular published!');
      setShowNewsModal(false);
      const updated = await fetch('/api/news').then((r) => r.json());
      if (updated.success) setNewsList(updated.data || []);
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Failed to save.');
    }
  };

  const handleDeleteNews = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to retract "${title}"?`)) return;
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to delete circular.');
      showNotification('success', 'Circular retracted.');
      setNewsList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- CRUD: GALLERY ---
  const handleOpenGalleryModal = (item?: GalleryItem) => {
    if (item) {
      setEditingGalleryId(item._id);
      setGalleryForm({
        title: item.title,
        category: item.category,
        imageUrl: item.imageUrl,
        description: item.description || '',
      });
    } else {
      setEditingGalleryId(null);
      setGalleryForm({
        title: '',
        category: 'Symposium',
        imageUrl: '',
        description: '',
      });
    }
    setShowGalleryModal(true);
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryForm.imageUrl) {
      showNotification('error', 'Please upload or provide an image URL.');
      return;
    }
    try {
      const url = editingGalleryId ? `/api/gallery/${editingGalleryId}` : '/api/gallery';
      const method = editingGalleryId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(galleryForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save photograph.');
      showNotification('success', editingGalleryId ? 'Photo updated successfully!' : 'Photo added to Gallery!');
      setShowGalleryModal(false);
      const updated = await fetch('/api/gallery').then((r) => r.json());
      if (updated.success) setGalleryList(updated.data || []);
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Failed to save.');
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm('Are you sure you want to delete this photograph?')) return;
    try {
      const res = await fetch(`/api/gallery/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to delete photo.');
      showNotification('success', 'Photograph deleted.');
      setGalleryList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  // --- CRUD: INQUIRIES ---
  const handleUpdateInquiryStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/contact/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to update status');
      showNotification('success', `Inquiry marked as ${newStatus}.`);
      setInquiriesList((prev) =>
        prev.map((inq) => (inq._id === id ? { ...inq, status: newStatus } : inq))
      );
      setViewDetailModal((current) =>
        current && current.type === 'inquiry' && current.data._id === id
          ? { ...current, data: { ...current.data, status: newStatus } }
          : current
      );
    } catch (err) {
      showNotification('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  // --- LOGIN SCREEN ---
  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a101d] via-[#0f172a] to-[#0a101d] text-white flex flex-col justify-between">
        {/* Top Chapter Affiliate Bar */}
        <div className="bg-black/50 backdrop-blur-md border-b border-white/10 text-slate-300 font-label-sm text-[10px] sm:text-xs tracking-wider uppercase">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2">
            <span className="truncate font-semibold text-slate-200">THE INDIAN INSTITUTE OF METALS • BHUBANESWAR CHAPTER</span>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-slate-400 hidden md:inline">AFFILIATED TO IIM HQ, KOLKATA</span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
                title="Return to Public Website"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Public Portal</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Center Login Box */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 my-auto">
          <div className="w-full max-w-md bg-white/[0.04] border border-white/10 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6 relative overflow-hidden" suppressHydrationWarning>
            {/* Subtle brand glow accent */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>

            {/* Official Logo & Brand Header */}
            <div className="flex flex-col items-center text-center gap-3 relative z-10">
              <div className="bg-white p-3 rounded-2xl shadow-xl border border-white/30 hover:scale-105 transition-transform duration-300">
                <Image
                  src="/assets/images/logo1.svg"
                  alt="The Indian Institute of Metals Logo"
                  width={180}
                  height={54}
                  className="h-12 sm:h-14 w-auto object-contain"
                  style={{ width: 'auto', height: 'auto' }}
                  priority
                />
              </div>

              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  The Indian Institute of Metals
                </h1>
                <p className="text-xs sm:text-sm font-medium text-amber-400">
                  Bhubaneswar Chapter Secretariat
                </p>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] uppercase tracking-wider text-slate-300 font-semibold border border-white/10 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Executive Admin Terminal</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 relative z-10" suppressHydrationWarning>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="loginEmail">
                  Admin Email Address
                </label>
                <input
                  id="loginEmail"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@iimbhubaneswar.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  suppressHydrationWarning
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="loginPassword">
                  Security Password
                </label>
                <input
                  id="loginPassword"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                  suppressHydrationWarning
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                id="login-submit-btn"
                type="submit"
                suppressHydrationWarning
                onClick={handleLogin}
                disabled={loginLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-semibold text-sm shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer touch-manipulation select-none"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating Session...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sign In to Executive Console</span>
                  </>
                )}
              </button>
            </form>



            {/* Link back to public site */}
            <div className="text-center pt-2 border-t border-white/5 relative z-10">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <span>← Return to Public Website (iimbbsr.in)</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Institutional Seal Footer */}
        <div className="py-3 px-4 text-center text-[11px] text-slate-400 border-t border-white/5 bg-black/40">
          <span>CSIR – Institute of Minerals and Materials Technology (CSIR-IMMT), Acharya Vihar, Bhubaneswar - 751013, Odisha, India</span>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED CONSOLE ---
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar: Fixed on Desktop, Drawer on Mobile */}
      {/* Sidebar: Fixed on Desktop, Drawer on Mobile */}
      <aside
        id="admin-tabs-bar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 text-white flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Header / Brand */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <Link href="/" target="_blank" className="flex items-center gap-3 min-w-0 group" title="Open Public Website">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-slate-950 text-base shadow-md shrink-0">
                IIM
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-sm text-white tracking-tight truncate leading-tight group-hover:text-primary transition-colors">
                  IIM Bhubaneswar
                </span>
                <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                  Secretariat Console
                </span>
              </div>
            </Link>
            {/* Mobile close button */}
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden cursor-pointer"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1.5 overflow-y-auto flex-1">
            <div className="px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase text-slate-500">
              Management Modules
            </div>
            {ADMIN_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              const tabHref = t.id === 'overview' ? '/admin' : `/admin/${t.id}`;

              // Dynamic count badges
              let badgeCount: number | null = null;
              let isAlertBadge = false;

              if (t.id === 'members') {
                badgeCount = stats?.totalMembers ?? (membersList.length > 0 ? membersList.length : null);
              } else if (t.id === 'applications') {
                const count = stats?.pendingApplications ?? applicationsList.length;
                badgeCount = count > 0 ? count : null;
                isAlertBadge = true;
              } else if (t.id === 'events') {
                badgeCount = eventsList.length > 0 ? eventsList.length : null;
              } else if (t.id === 'news') {
                badgeCount = stats?.totalCirculars ?? (newsList.length > 0 ? newsList.length : null);
              } else if (t.id === 'gallery') {
                badgeCount = galleryList.length > 0 ? galleryList.length : null;
              } else if (t.id === 'inquiries') {
                const unreadCount = inquiriesList.filter((i) => i.status === 'New').length;
                badgeCount = unreadCount > 0 ? unreadCount : inquiriesList.length > 0 ? inquiriesList.length : null;
                isAlertBadge = unreadCount > 0;
              }

              return (
                <Link
                  key={t.id}
                  href={tabHref}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSwitchTab(t.id as TabType);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer select-none ${
                    active
                      ? 'bg-primary text-white shadow-md shadow-primary/25'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span className="truncate">{t.label}</span>
                  </div>
                  {badgeCount !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        active
                          ? 'bg-white/20 text-white'
                          : isAlertBadge
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/70 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 transition group"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-primary transition-colors" />
              <span>Public Website</span>
            </span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 group-hover:text-white">
              ↗
            </span>
          </Link>

          <div className="px-3 py-2.5 rounded-xl bg-slate-800/50 border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary to-blue-400 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                {(adminUser?.name || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate leading-tight">
                  {adminUser?.name || 'Administrator'}
                </span>
                <span className="text-[10px] text-amber-400 font-medium truncate leading-tight">
                  {adminUser?.role || 'Executive Admin'}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0 min-h-screen">
        {/* Unified Top Sticky Header */}
        <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden cursor-pointer shrink-0 transition"
              aria-label="Open Sidebar Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs truncate">
              <span className="text-slate-400 font-medium hidden sm:inline">Admin Console</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-bold text-slate-900 text-sm sm:text-base capitalize">
                {ADMIN_TABS.find((t) => t.id === activeTab)?.label || 'Overview'}
              </span>
            </div>
            <div className="hidden lg:flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Live Secretariat</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition"
              title="Open Live Public Website"
            >
              <span>Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
              <div className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px]">
                {(adminUser?.name || 'A').charAt(0).toUpperCase()}
              </div>
              <span className="font-semibold text-slate-800 max-w-[120px] truncate">
                {adminUser?.name || 'Admin'}
              </span>
            </div>

            <button
              id="admin-logout-btn"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Sign Out of Admin Console"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Page Content Body */}
        <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
          {/* Feedback Alert Banner */}
          {feedback && (
            <div
              className={`p-4 rounded-xl flex items-center gap-2.5 text-sm shadow-sm transition-all ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <main className="flex-1 w-full flex flex-col gap-6">
            {/* Loading Spinner */}
            {loadingData ? (
              <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm font-medium">Loading {activeTab} data...</p>
              </div>
            ) : (
              <>
                {/* ================= TAB 1: OVERVIEW ================= */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <BarChart3 className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Executive Operations &amp; Analytics
                            </h3>
                            <p className="text-xs text-slate-500">
                              Real-time council metrics, membership records, and activity status
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleOpenMemberModal()}
                          className="px-3.5 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Enroll Member</span>
                        </button>
                        <button
                          onClick={() => handleOpenEventModal()}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Calendar className="w-4 h-4" />
                          <span>Publish Event</span>
                        </button>
                        <button
                          onClick={() => handleOpenNewsModal()}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Newspaper className="w-4 h-4" />
                          <span>Publish Notice</span>
                        </button>
                      </div>
                    </div>

                    {/* KPI 4-Card Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between group hover:border-primary/40 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 font-medium">Total Members</span>
                          <div className="p-2 rounded-xl bg-blue-50 text-primary">
                            <Users className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-black text-slate-900 tracking-tight">
                            {stats?.totalMembers || membersList.length || 0}
                          </span>
                          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active Directory</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between group hover:border-primary/40 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 font-medium">Life Fellows</span>
                          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-black text-indigo-600 tracking-tight">
                            {stats?.cadreComposition?.lifeMembers || 0}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                            Permanent Voting Cadre
                          </span>
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between group hover:border-amber-400/50 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 font-medium">Pending Apps</span>
                          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                            <FileCheck className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-black text-amber-600 tracking-tight">
                            {stats?.pendingApplications || applicationsList.length || 0}
                          </span>
                          <span className="text-[11px] text-amber-500 font-medium block mt-0.5">
                            Scrutiny Queue
                          </span>
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between group hover:border-slate-400/50 transition">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 font-medium">Gazette Circulars</span>
                          <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                            <Newspaper className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-black text-slate-900 tracking-tight">
                            {stats?.totalCirculars || newsList.length || 0}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                            Published Notices
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Module Jump Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <button
                        onClick={() => handleSwitchTab('applications')}
                        className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:border-primary hover:shadow-sm text-left transition flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-primary group-hover:text-white transition">
                            <FileCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 group-hover:text-primary transition">
                              Scrutiny Queue
                            </h4>
                            <p className="text-[11px] text-slate-500">Review pending admissions</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition" />
                      </button>

                      <button
                        onClick={() => handleSwitchTab('inquiries')}
                        className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:border-primary hover:shadow-sm text-left transition flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600 group-hover:bg-primary group-hover:text-white transition">
                            <Mail className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 group-hover:text-primary transition">
                              Portal Dispatches
                            </h4>
                            <p className="text-[11px] text-slate-500">Contact form messages</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition" />
                      </button>

                      <button
                        onClick={() => handleSwitchTab('gallery')}
                        className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs hover:border-primary hover:shadow-sm text-left transition flex items-center justify-between group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-primary group-hover:text-white transition">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 group-hover:text-primary transition">
                              Archival Gallery
                            </h4>
                            <p className="text-[11px] text-slate-500">Ceremony &amp; event photos</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary group-hover:translate-x-0.5 transition" />
                      </button>
                    </div>

                    {/* Security Audit Trail Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">Security Audit Trail</h3>
                          <p className="text-xs text-slate-500">
                            Live activity logs of administrative changes across 15 collections
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">
                            {auditLogs.length} Records
                          </span>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Timestamp</th>
                              <th className="px-4 py-3 font-semibold">Admin</th>
                              <th className="px-4 py-3 font-semibold">Action</th>
                              <th className="px-4 py-3 font-semibold">Target Entity</th>
                              <th className="px-4 py-3 font-semibold">Details</th>
                              <th className="px-4 py-3 font-semibold">IP Address</th>
                              <th className="px-4 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {auditLogs.map((log) => (
                              <tr
                                key={log._id}
                                onClick={() => setViewDetailModal({ type: 'audit', data: log })}
                                className="hover:bg-blue-50/60 transition cursor-pointer group"
                                title="Click row to view full audit record details"
                              >
                                <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                                  {new Date(log.createdAt).toLocaleString()}
                                </td>
                                <td className="px-4 py-3 font-semibold text-slate-800">{log.adminName}</td>
                                <td className="px-4 py-3">
                                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-mono text-[10px] rounded font-medium">
                                    {log.action}
                                  </span>
                                </td>
                                <td className="px-4 py-3 font-medium text-slate-700">{log.targetEntity}</td>
                                <td className="px-4 py-3 text-slate-600 line-clamp-2 max-w-xs">{log.details}</td>
                                <td className="px-4 py-3 font-mono text-slate-400">{log.ipAddress || '127.0.0.1'}</td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setViewDetailModal({ type: 'audit', data: log });
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 group-hover:bg-primary group-hover:text-white text-slate-700 text-xs font-semibold transition"
                                    title="View Record Details"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View</span>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================= TAB 2: MEMBERS ================= */}
                {activeTab === 'members' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Institutional Directory Roster
                            </h3>
                            <p className="text-xs text-slate-500">
                              Comprehensive register of Life Fellows, Corporate Members, and Student Cadre
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setShowImportModal(true)}
                          className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                          title="Upload Excel or CSV roster"
                        >
                          <FileSpreadsheet className="w-4 h-4" />
                          <span>Import Excel / CSV</span>
                        </button>
                        <button
                          onClick={() => handleOpenMemberModal()}
                          className="px-3.5 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Enroll Member</span>
                        </button>
                      </div>
                    </div>

                    {/* Summary KPI Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Total Enrolled</span>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{membersList.length}</div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Life Members</span>
                        <div className="text-xl font-bold text-primary mt-0.5">
                          {membersList.filter((m) => m.category?.toLowerCase().includes('life')).length}
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Active Status</span>
                        <div className="text-xl font-bold text-emerald-600 mt-0.5">
                          {membersList.filter((m) => m.status === 'Active').length}
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Matching Filter</span>
                        <div className="text-xl font-bold text-slate-700 mt-0.5">
                          {
                            membersList.filter((m) => {
                              const matchesSearch =
                                !searchQuery ||
                                m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                m.memberCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                m.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                m.city?.toLowerCase().includes(searchQuery.toLowerCase());
                              const matchesCategory =
                                categoryFilter === 'all' || m.category?.toLowerCase() === categoryFilter.toLowerCase();
                              const matchesStatus =
                                statusFilter === 'all' || m.status?.toLowerCase() === statusFilter.toLowerCase();
                              return matchesSearch && matchesCategory && matchesStatus;
                            }).length
                          }
                        </div>
                      </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                      <div className="relative w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search member by name, roll no, or organization..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                        {/* Cadre / Category Filter */}
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Categories</option>
                          <option value="life member">Life Member</option>
                          <option value="corporate member">Corporate Member</option>
                          <option value="student member">Student Member</option>
                          <option value="associate member">Associate Member</option>
                          <option value="honorary fellow">Honorary Fellow</option>
                        </select>

                        {/* Status Filter */}
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Status</option>
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>

                        {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setCategoryFilter('all');
                              setStatusFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Roll No</th>
                              <th className="px-4 py-3 font-semibold">Full Name</th>
                              <th className="px-4 py-3 font-semibold">Category</th>
                              <th className="px-4 py-3 font-semibold">Organization</th>
                              <th className="px-4 py-3 font-semibold">City</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {membersList
                              .filter((m) => {
                                const matchesSearch =
                                  !searchQuery ||
                                  m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  m.memberCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  m.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  m.city?.toLowerCase().includes(searchQuery.toLowerCase());
                                const matchesCategory =
                                  categoryFilter === 'all' ||
                                  m.category?.toLowerCase() === categoryFilter.toLowerCase();
                                const matchesStatus =
                                  statusFilter === 'all' || m.status?.toLowerCase() === statusFilter.toLowerCase();
                                return matchesSearch && matchesCategory && matchesStatus;
                              })
                              .map((m) => (
                                <tr
                                  key={m._id}
                                  onClick={() => setViewDetailModal({ type: 'member', data: m })}
                                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                                  title="Click row to view member dossier details"
                                >
                                  <td className="px-4 py-3 font-mono font-semibold text-slate-800">
                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200/60">
                                      {m.memberCode}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="font-bold text-slate-900">{m.name}</div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-medium rounded-full text-[10px] border border-blue-100">
                                      {m.category}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-slate-700">{m.organization}</td>
                                  <td className="px-4 py-3 text-slate-500">{m.city}</td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`px-2 py-0.5 font-semibold text-[10px] rounded-full ${
                                        m.status === 'Active'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-slate-100 text-slate-500'
                                      }`}
                                    >
                                      {m.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setViewDetailModal({ type: 'member', data: m });
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-lg transition"
                                        title="View Member Details"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenMemberModal(m);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-lg transition"
                                        title="Edit Member"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteMember(m._id, m.name);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                        title="Delete Member"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================= TAB 3: APPLICATIONS ================= */}
                {activeTab === 'applications' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Membership Scrutiny Queue
                            </h3>
                            <p className="text-xs text-slate-500">
                              Applications submitted via /membership portal awaiting Executive review and seal
                            </p>
                          </div>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 bg-amber-50 text-amber-700 font-semibold text-xs rounded-xl border border-amber-200 shrink-0 self-start sm:self-auto">
                        {applicationsList.length} Pending In Queue
                      </span>
                    </div>

                    {/* Summary KPI Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Total Dossiers</span>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{applicationsList.length}</div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Pending Review</span>
                        <div className="text-xl font-bold text-amber-600 mt-0.5">
                          {
                            applicationsList.filter(
                              (a) => a.verificationStatus !== 'Approved' && a.verificationStatus !== 'Rejected'
                            ).length
                          }
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Approved / Sealed</span>
                        <div className="text-xl font-bold text-emerald-600 mt-0.5">
                          {applicationsList.filter((a) => a.verificationStatus === 'Approved').length}
                        </div>
                      </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                      <div className="relative w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search applicant name, docket no, email, or post..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                        <select
                          value={cadreFilter}
                          onChange={(e) => setCadreFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Cadres Sought</option>
                          <option value="life member">Life Member</option>
                          <option value="corporate member">Corporate Member</option>
                          <option value="student member">Student Member</option>
                          <option value="associate member">Associate Member</option>
                        </select>

                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Status</option>
                          <option value="docs pending">Docs Pending</option>
                          <option value="hod endorsed">HOD Endorsed</option>
                          <option value="ready for seal">Ready for Seal</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>

                        {(searchQuery || cadreFilter !== 'all' || statusFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setCadreFilter('all');
                              setStatusFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Docket No</th>
                              <th className="px-4 py-3 font-semibold">Applicant Name</th>
                              <th className="px-4 py-3 font-semibold">Contact</th>
                              <th className="px-4 py-3 font-semibold">Organization &amp; Post</th>
                              <th className="px-4 py-3 font-semibold">Cadre Sought</th>
                              <th className="px-4 py-3 font-semibold">Attached File</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {applicationsList
                              .filter((app) => {
                                const matchesSearch =
                                  !searchQuery ||
                                  app.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  app.docketNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  app.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  app.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  app.phone?.toLowerCase().includes(searchQuery.toLowerCase());
                                const matchesCadre =
                                  cadreFilter === 'all' ||
                                  app.cadreSought?.toLowerCase() === cadreFilter.toLowerCase();
                                const matchesStatus =
                                  statusFilter === 'all' ||
                                  app.verificationStatus?.toLowerCase() === statusFilter.toLowerCase();
                                return matchesSearch && matchesCadre && matchesStatus;
                              })
                              .map((app) => (
                                <tr
                                  key={app._id}
                                  onClick={() => setViewDetailModal({ type: 'application', data: app })}
                                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                                  title="Click row to view full application dossier"
                                >
                                  <td className="px-4 py-3 font-mono font-bold text-slate-800">
                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200/60">
                                      {app.docketNo}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 font-bold text-slate-900">{app.fullName}</td>
                                  <td className="px-4 py-3 text-slate-500">
                                    <div>{app.email}</div>
                                    <div className="text-[10px] text-slate-400">{app.phone}</div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="font-medium text-slate-800">{app.organization}</div>
                                    <div className="text-[10px] text-slate-400">{app.designation}</div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold rounded text-[10px] border border-blue-100">
                                      {app.cadreSought}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    {app.documentsUrl ? (
                                      <a
                                        href={app.documentsUrl}
                                        download={app.documentFileName || `${app.docketNo}-credentials`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-primary hover:text-white text-slate-700 text-xs font-semibold rounded-lg transition border border-slate-200 shadow-2xs"
                                        title={`Download/View ${app.documentFileName || 'File'} (Stored directly in MongoDB)`}
                                      >
                                        <Paperclip className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[110px]">
                                          {app.documentFileName || 'View File'}
                                        </span>
                                      </a>
                                    ) : (
                                      <span className="text-slate-400 text-xs italic">No File</span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                        app.verificationStatus === 'Approved'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : app.verificationStatus === 'Ready for Seal'
                                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                                      }`}
                                    >
                                      {app.verificationStatus}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setViewDetailModal({ type: 'application', data: app });
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 group-hover:bg-primary group-hover:text-white text-primary text-xs font-semibold transition"
                                        title="View Application Dossier"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>View</span>
                                      </button>
                                      <select
                                        value={app.verificationStatus}
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(e) => handleUpdateAppStatus(app._id, e.target.value)}
                                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                      >
                                        <option value="Docs Pending">Docs Pending</option>
                                        <option value="HOD Endorsed">HOD Endorsed</option>
                                        <option value="Ready for Seal">Ready for Seal</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                      </select>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================= TAB 4: EVENTS ================= */}
                {activeTab === 'events' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Calendar className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Flagship Events &amp; Symposia
                            </h3>
                            <p className="text-xs text-slate-500">
                              Upcoming national conferences, technical workshops, and endowment lectures
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleOpenEventModal()}
                        className="px-3.5 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-2 shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Publish Event</span>
                      </button>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                      <div className="relative w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search event title, venue, or symposium type..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Status</option>
                          <option value="upcoming">Upcoming</option>
                          <option value="ongoing">Ongoing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {(searchQuery || statusFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setStatusFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {eventsList
                        .filter((e) => {
                          const matchesSearch =
                            !searchQuery ||
                            e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            e.venue?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            e.eventType?.toLowerCase().includes(searchQuery.toLowerCase());
                          const matchesStatus =
                            statusFilter === 'all' || e.status?.toLowerCase() === statusFilter.toLowerCase();
                          return matchesSearch && matchesStatus;
                        })
                        .map((e) => (
                          <div
                            key={e._id}
                            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between overflow-hidden group"
                          >
                            {e.bannerImage ? (
                              <div className="h-44 w-full relative bg-slate-100 overflow-hidden">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={e.bannerImage}
                                  alt={e.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                />
                                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-xs">
                                    {e.eventType}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                      e.status === 'Upcoming'
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-slate-700 text-white'
                                    }`}
                                  >
                                    {e.status}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="h-28 w-full bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 flex items-center justify-between relative">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white">
                                  {e.eventType}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    e.status === 'Upcoming'
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-slate-600 text-slate-200'
                                  }`}
                                >
                                  {e.status}
                                </span>
                              </div>
                            )}

                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                              <div className="space-y-2">
                                <h4 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-primary transition-colors">
                                  {e.title}
                                </h4>
                                <div className="text-xs text-slate-500 space-y-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span>
                                      {new Date(e.eventDate).toLocaleDateString()} {e.time ? `• ${e.time}` : ''}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">{e.venue}</span>
                                  </div>
                                </div>
                                <p className="text-xs text-slate-600 line-clamp-2">{e.description}</p>
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleOpenEventModal(e)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-primary hover:bg-slate-100 transition flex items-center gap-1"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(e._id, e.title)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition flex items-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* ================= TAB 5: NEWS ================= */}
                {activeTab === 'news' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Newspaper className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Official Gazette &amp; Circulars
                            </h3>
                            <p className="text-xs text-slate-500">
                              Executive notices, calls for papers, elections, and chapter circulars
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleOpenNewsModal()}
                        className="px-3.5 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-2 shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Publish Circular</span>
                      </button>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                      <div className="relative w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search circular no, title, or summary..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Categories</option>
                          <option value="general">General</option>
                          <option value="election">Election</option>
                          <option value="awards">Awards</option>
                          <option value="conference">Conference</option>
                          <option value="tender">Tender</option>
                        </select>

                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Status</option>
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>

                        {(searchQuery || categoryFilter !== 'all' || statusFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setCategoryFilter('all');
                              setStatusFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Circular No</th>
                              <th className="px-4 py-3 font-semibold">Title</th>
                              <th className="px-4 py-3 font-semibold">Category</th>
                              <th className="px-4 py-3 font-semibold">Summary</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {newsList
                              .filter((n) => {
                                const matchesSearch =
                                  !searchQuery ||
                                  n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  n.circularNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  n.summary?.toLowerCase().includes(searchQuery.toLowerCase());
                                const matchesCategory =
                                  categoryFilter === 'all' ||
                                  n.category?.toLowerCase() === categoryFilter.toLowerCase();
                                const matchesStatus =
                                  statusFilter === 'all' ||
                                  (statusFilter === 'published' && n.isPublished !== false) ||
                                  (statusFilter === 'draft' && n.isPublished === false);
                                return matchesSearch && matchesCategory && matchesStatus;
                              })
                              .map((n) => (
                                <tr
                                  key={n._id}
                                  onClick={() => setViewDetailModal({ type: 'news', data: n })}
                                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                                  title="Click row to view circular details"
                                >
                                  <td className="px-4 py-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200/60">
                                      {n.circularNo || 'N/A'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 font-bold text-slate-900 max-w-xs">{n.title}</td>
                                  <td className="px-4 py-3">
                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-medium rounded-full text-[10px] border border-blue-100">
                                      {n.category}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-slate-500 line-clamp-2 max-w-sm">{n.summary}</td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        n.isPublished !== false
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-slate-100 text-slate-500'
                                      }`}
                                    >
                                      {n.isPublished !== false ? 'Published' : 'Draft'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setViewDetailModal({ type: 'news', data: n });
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-lg transition"
                                        title="View Circular Details"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenNewsModal(n);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-lg transition"
                                        title="Edit Circular"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteNews(n._id, n.title);
                                        }}
                                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                        title="Delete Circular"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================= TAB 6: GALLERY ================= */}
                {activeTab === 'gallery' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Archival Photo Gallery
                            </h3>
                            <p className="text-xs text-slate-500">
                              Visual documentation of conferences, ceremonies, and field excursions
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleOpenGalleryModal()}
                        className="px-3.5 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-2 shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Upload Photograph</span>
                      </button>
                    </div>

                    {/* Category Filter Toolbar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                        {Array.from(
                          new Set([
                            'all',
                            ...galleryList.map((g) => g.category).filter(Boolean),
                          ])
                        ).map(
                          (cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCategoryFilter(cat)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 cursor-pointer ${
                                categoryFilter.toLowerCase() === cat.toLowerCase()
                                  ? 'bg-primary text-white shadow-xs'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                              }`}
                            >
                              {cat === 'all' ? 'All Photos' : cat}
                            </button>
                          )
                        )}
                      </div>

                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search photos..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white"
                        />
                      </div>
                    </div>

                    {/* Cards Grid - Modern Professional Card Layout with Separated Image & Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
                      {galleryList
                        .filter((g) => {
                          const matchesSearch =
                            !searchQuery ||
                            g.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            g.description?.toLowerCase().includes(searchQuery.toLowerCase());
                          const matchesCategory =
                            categoryFilter === 'all' ||
                            g.category?.toLowerCase() === categoryFilter.toLowerCase();
                          return matchesSearch && matchesCategory;
                        })
                        .map((g) => (
                          <div
                            key={g._id}
                            className="group bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1"
                          >
                            {/* 1. Image Thumbnail Canvas - 100% Crisp Visible Image */}
                            <div
                              onClick={() => setViewDetailModal({ type: 'gallery', data: g })}
                              className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 cursor-pointer"
                            >
                              {/* Background Cover Image */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={g.imageUrl}
                                alt={g.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                              />

                              {/* Light Hover Overlay with LightGallery Zoom Icon */}
                              <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                                <div className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-white/80 flex items-center justify-center text-primary shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
                                  <ZoomIn className="w-5 h-5 text-primary" />
                                </div>
                              </div>

                              {/* Top Bar: Category Pill & Quick View Eye Button */}
                              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-white/90 backdrop-blur-md text-slate-800 border border-white/60 shadow-xs">
                                  {g.category}
                                </span>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewDetailModal({ type: 'gallery', data: g });
                                  }}
                                  className="pointer-events-auto inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-slate-700 hover:text-primary hover:bg-white border border-white/60 shadow-xs transition-all cursor-pointer"
                                  title="View full photograph"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* 2. Lower Content & Action Bar - Clean White Card Body */}
                            <div className="p-4 sm:p-4.5 flex flex-col justify-between flex-1 gap-3 bg-white">
                              {/* Title & Description */}
                              <div>
                                <h4
                                  onClick={() => setViewDetailModal({ type: 'gallery', data: g })}
                                  className="font-bold text-sm sm:text-[15px] text-slate-900 line-clamp-1 group-hover:text-primary transition-colors cursor-pointer leading-snug"
                                  title={g.title}
                                >
                                  {g.title}
                                </h4>
                                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed min-h-[34px]">
                                  {g.description || 'Archival photograph document of the Indian Institute of Metals.'}
                                </p>
                              </div>

                              {/* Dedicated Bottom Actions Row */}
                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
                                <button
                                  type="button"
                                  onClick={() => setViewDetailModal({ type: 'gallery', data: g })}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary transition cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary" />
                                  <span>Preview</span>
                                </button>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenGalleryModal(g)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-primary hover:text-white text-slate-700 text-xs font-semibold border border-slate-200/60 shadow-2xs transition cursor-pointer"
                                    title="Edit photograph"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteGallery(g._id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 text-xs font-semibold border border-rose-100 shadow-2xs transition cursor-pointer"
                                    title="Delete photograph"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* ================= TAB 7: INQUIRIES ================= */}
                {activeTab === 'inquiries' && (
                  <div className="space-y-5">
                    {/* Page Header / Action Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Mail className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 text-base leading-snug">
                              Official Inquiries &amp; Dispatches
                            </h3>
                            <p className="text-xs text-slate-500">
                              Messages received via website /contact portal for Chapter Secretariat
                            </p>
                          </div>
                        </div>
                      </div>
                      <span className="px-3.5 py-1.5 bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 shrink-0 self-start sm:self-auto">
                        {inquiriesList.length} Messages Logged
                      </span>
                    </div>

                    {/* Summary KPI Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Total Inquiries</span>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{inquiriesList.length}</div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">New / Unread</span>
                        <div className="text-xl font-bold text-amber-600 mt-0.5">
                          {inquiriesList.filter((i) => i.status === 'New').length}
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
                        <span className="text-xs text-slate-500 font-medium">Resolved</span>
                        <div className="text-xl font-bold text-emerald-600 mt-0.5">
                          {inquiriesList.filter((i) => i.status === 'Resolved').length}
                        </div>
                      </div>
                    </div>

                    {/* Filter & Search Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                      <div className="relative w-full md:max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search by sender name, email, subject, or docket ID..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition"
                        />
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto">
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                          className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="all">All Status</option>
                          <option value="new">New</option>
                          <option value="in progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        {(searchQuery || statusFilter !== 'all') && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setStatusFilter('all');
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 font-semibold transition"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-3 font-semibold">Docket ID</th>
                              <th className="px-4 py-3 font-semibold">Sender</th>
                              <th className="px-4 py-3 font-semibold">Subject</th>
                              <th className="px-4 py-3 font-semibold">Message</th>
                              <th className="px-4 py-3 font-semibold">Attached File</th>
                              <th className="px-4 py-3 font-semibold">Status</th>
                              <th className="px-4 py-3 font-semibold text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {inquiriesList
                              .filter((inq) => {
                                const matchesSearch =
                                  !searchQuery ||
                                  inq.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  inq.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  inq.subjectRef?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  inq.docketId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  inq.messageBody?.toLowerCase().includes(searchQuery.toLowerCase());
                                const matchesStatus =
                                  statusFilter === 'all' || inq.status?.toLowerCase() === statusFilter.toLowerCase();
                                return matchesSearch && matchesStatus;
                              })
                              .map((inq) => (
                                <tr
                                  key={inq._id}
                                  onClick={() => setViewDetailModal({ type: 'inquiry', data: inq })}
                                  className="hover:bg-blue-50/60 transition cursor-pointer group"
                                  title="Click row to view inquiry details"
                                >
                                  <td className="px-4 py-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200/60">
                                      {inq.docketId}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="font-bold text-slate-900">{inq.fullName}</div>
                                    <div className="text-[10px] text-slate-400">
                                      {inq.email} • {inq.phone}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 font-semibold text-slate-800">{inq.subjectRef}</td>
                                  <td className="px-4 py-3 text-slate-600 line-clamp-2 max-w-xs">{inq.messageBody}</td>
                                  <td className="px-4 py-3">
                                    {inq.attachmentUrl ? (
                                      <a
                                        href={inq.attachmentUrl}
                                        download={inq.attachmentFileName || `${inq.docketId}-attachment`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-primary hover:text-white text-slate-700 text-xs font-semibold rounded-lg transition border border-slate-200 shadow-2xs"
                                        title={`Download/View ${inq.attachmentFileName || 'File'} (Stored directly in MongoDB)`}
                                      >
                                        <Paperclip className="w-3.5 h-3.5" />
                                        <span className="truncate max-w-[110px]">
                                          {inq.attachmentFileName || 'View File'}
                                        </span>
                                      </a>
                                    ) : (
                                      <span className="text-slate-400 text-xs italic">No File</span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        inq.status === 'Resolved'
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : inq.status === 'In Progress'
                                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                                      }`}
                                    >
                                      {inq.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setViewDetailModal({ type: 'inquiry', data: inq });
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 group-hover:bg-primary group-hover:text-white text-primary text-xs font-semibold transition"
                                        title="View Inquiry Details"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>View</span>
                                      </button>
                                      <select
                                        value={inq.status}
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(e) => handleUpdateInquiryStatus(inq._id, e.target.value)}
                                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                      >
                                        <option value="New">New</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                      </select>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* ================= MODAL: MEMBER ================= */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  Import Members Roster (Excel / CSV)
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportPreview([]);
                  setImportStatus(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Upload the official Chapter membership Excel or CSV roster (containing member code, full name, category, organization, designation, email, phone).
            </p>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">Need the format template?</span>
              <button
                type="button"
                onClick={downloadSampleExcel}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>Download Sample Excel Template (.xlsx)</span>
              </button>
            </div>

            <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 bg-slate-50/50">
              <input
                type="file"
                id="memberRosterFile"
                accept=".xlsx, .xls, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, text/csv"
                onChange={handleSpreadsheetFileChange}
                className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-container cursor-pointer"
              />
              <span className="text-[11px] text-slate-400">Supported formats: .XLSX (Microsoft Excel), .XLS, or .CSV</span>
            </div>

            {importPreview.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Preview: {importPreview.length} records ready to import
                  </span>
                </div>
                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-[11px] text-slate-600">
                    <thead className="bg-slate-100 text-slate-700 sticky top-0">
                      <tr>
                        <th className="p-2 font-semibold">Roll No</th>
                        <th className="p-2 font-semibold">Name</th>
                        <th className="p-2 font-semibold">Category</th>
                        <th className="p-2 font-semibold">Organization</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importPreview.slice(0, 10).map((r, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="p-2 font-mono font-medium">{r.memberCode || r.membershipId || r['Membership ID']}</td>
                          <td className="p-2 font-medium">{r.name || r['Name']}</td>
                          <td className="p-2">{r.category || r['Category'] || 'Life Member'}</td>
                          <td className="p-2">{r.organization || r['Organization']}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {importPreview.length > 10 && (
                    <div className="p-2 text-center text-[10px] text-slate-400 bg-slate-50">
                      + {importPreview.length - 10} more records in file
                    </div>
                  )}
                </div>
              </div>
            )}

            {importStatus && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${importStatus.startsWith('Success')
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
                  }`}
              >
                {importStatus}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t">
              <button
                type="button"
                onClick={() => {
                  setShowImportModal(false);
                  setImportPreview([]);
                  setImportStatus(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importPreview.length === 0 || importLoading}
                onClick={handleExecuteImport}
                className="px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-sm transition flex items-center gap-1.5"
              >
                {importLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <span>Confirm &amp; Import {importPreview.length} Members</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingMemberId ? 'Edit Member Record' : 'Enroll New Member'}
              </h3>
              <button onClick={() => setShowMemberModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveMember} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Roll / Member Code</label>
                  <input
                    type="text"
                    required
                    value={memberForm.memberCode}
                    onChange={(e) => setMemberForm({ ...memberForm, memberCode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={memberForm.category}
                    onChange={(e) => setMemberForm({ ...memberForm, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Life Member">Life Member</option>
                    <option value="Fellow">Fellow</option>
                    <option value="Student Member">Student Member</option>
                    <option value="Annual Member">Annual Member</option>
                    <option value="Corporate Member">Corporate Member</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  placeholder="e.g. Dr. Alok Kumar Mohanty"
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Organization / College</label>
                <input
                  type="text"
                  required
                  value={memberForm.organization}
                  onChange={(e) => setMemberForm({ ...memberForm, organization: e.target.value })}
                  placeholder="e.g. Tata Steel / CSIR-IMMT"
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={memberForm.city}
                    onChange={(e) => setMemberForm({ ...memberForm, city: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={memberForm.state}
                    onChange={(e) => setMemberForm({ ...memberForm, state: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={memberForm.status}
                    onChange={(e) => setMemberForm({ ...memberForm, status: e.target.value as 'Active' | 'Inactive' })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="px-4 py-2 border rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary-container"
                >
                  {editingMemberId ? 'Update Member' : 'Enroll Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EVENT ================= */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingEventId ? 'Edit Event Details' : 'Publish New Technical Event'}
              </h3>
              <button onClick={() => setShowEventModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. 18th National Symposium on AHSS"
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Event Type</label>
                  <select
                    value={eventForm.eventType}
                    onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="National Symposium">National Symposium</option>
                    <option value="Technical Workshop">Technical Workshop</option>
                    <option value="Memorial Lecture">Memorial Lecture</option>
                    <option value="Annual General Meeting">Annual General Meeting</option>
                    <option value="Conference">Conference</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Colloquium">Colloquium</option>
                    <option value="Industrial Visit">Industrial Visit</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={eventForm.status}
                    onChange={(e) => setEventForm({ ...eventForm, status: e.target.value as EventItem['status'] })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={eventForm.eventDate}
                    onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Timing</label>
                  <input
                    type="text"
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Venue</label>
                <input
                  type="text"
                  required
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Banner Image</label>
                <ImageUpload
                  value={eventForm.bannerImage}
                  onChange={(url) => setEventForm({ ...eventForm, bannerImage: url })}
                  label="Upload Event Banner"
                  folder="/events"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 border rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary-container"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: NEWS ================= */}
      {showNewsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">
                {editingNewsId ? 'Edit Gazette Circular' : 'Publish Circular / Notice'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewsModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveNews} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Circular No</label>
                  <input
                    type="text"
                    required
                    value={newsForm.circularNo}
                    onChange={(e) => setNewsForm({ ...newsForm, circularNo: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newsForm.category}
                    onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="Circular">Circular</option>
                    <option value="Awards Notice">Awards Notice</option>
                    <option value="Secretariat Report">Secretariat Report</option>
                    <option value="Press Release">Press Release</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Circular Title</label>
                <input
                  type="text"
                  required
                  value={newsForm.title}
                  onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                  placeholder="e.g. Call for Papers: AHSS National Symposium 2026"
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Summary (Short Paragraph)</label>
                <textarea
                  rows={2}
                  required
                  value={newsForm.summary}
                  onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block font-semibold text-slate-700">
                    Attachment File or URL (Optional)
                  </label>
                  {newsForm.attachmentPdfUrl && (
                    <a
                      href={newsForm.attachmentPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Preview File</span>
                    </a>
                  )}
                </div>

                {/* Option A: Direct URL input + Quick Upload Button */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={newsForm.attachmentPdfUrl}
                      onChange={(e) => {
                        setNewsForm({ ...newsForm, attachmentPdfUrl: e.target.value });
                        setNewsUploadedFileName(null);
                      }}
                      placeholder="Paste URL ya right button se disk se upload karein..."
                      className="w-full pl-3 pr-8 py-2 border rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    {newsForm.attachmentPdfUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewsForm({ ...newsForm, attachmentPdfUrl: '' });
                          setNewsUploadedFileName(null);
                          setNewsUploadError(null);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                        title="Clear attachment"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <label
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold shrink-0 transition cursor-pointer ${
                      uploadingNewsFile
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait'
                        : 'bg-slate-900 hover:bg-primary text-white border-transparent shadow-xs'
                    }`}
                  >
                    {uploadingNewsFile ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Browse Disk</span>
                      </>
                    )}
                    <input
                      type="file"
                      onChange={handleNewsFileUpload}
                      disabled={uploadingNewsFile}
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Option B: Clickable Drop/Select Box */}
                <label
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed transition cursor-pointer ${
                    uploadingNewsFile
                      ? 'border-primary/40 bg-primary/5 cursor-wait'
                      : 'border-slate-300 bg-slate-50/70 hover:border-primary hover:bg-primary/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-primary">
                      {uploadingNewsFile ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : newsForm.attachmentPdfUrl ? (
                        <FileText className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <UploadCloud className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-700 truncate">
                        {uploadingNewsFile
                          ? 'Uploading file to local storage...'
                          : newsUploadedFileName
                          ? `Uploaded: ${newsUploadedFileName}`
                          : newsForm.attachmentPdfUrl
                          ? 'Attachment linked (Click here to replace from disk)'
                          : 'Click here to upload PDF / DOC / Image directly from disk'}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Supports PDF, DOC, DOCX, PNG, JPG (Max 15MB)
                      </p>
                    </div>
                  </div>
                  <input
                    type="file"
                    onChange={handleNewsFileUpload}
                    disabled={uploadingNewsFile}
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                    className="hidden"
                  />
                </label>

                {newsUploadError && (
                  <p className="flex items-center gap-1.5 text-[11px] text-rose-600 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{newsUploadError}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewsModal(false)}
                  className="px-4 py-2 border rounded-xl font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingNewsFile}
                  className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary-container disabled:opacity-60 cursor-pointer"
                >
                  {uploadingNewsFile
                    ? 'Uploading...'
                    : editingNewsId
                    ? 'Update Circular'
                    : 'Publish Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: GALLERY ================= */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-4 border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGalleryModal(false)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                  title="Return to Gallery"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <h3 className="font-bold text-slate-900 text-base">
                  {editingGalleryId ? 'Edit Photograph' : 'Upload Archival Photo'}
                </h3>
              </div>
              <button onClick={() => setShowGalleryModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGallery} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Photo Title / Caption</label>
                <input
                  type="text"
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  placeholder="e.g. 47th Foundation Day Awards Banquet"
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={galleryForm.category}
                  onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white"
                >
                  <option value="Chapter Gallery">Chapter Gallery</option>
                  <option value="Symposium">Symposium</option>
                  <option value="Foundation Day">Foundation Day</option>
                  <option value="Lectures">Lectures</option>
                  <option value="Field Visits">Field Visits</option>
                  <option value="Ceremonies">Ceremonies</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Photograph</label>
                <ImageUpload
                  value={galleryForm.imageUrl}
                  onChange={(url) => setGalleryForm({ ...galleryForm, imageUrl: url })}
                  label="Select Photo"
                  folder="/gallery"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={galleryForm.description}
                  onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGalleryModal(false)}
                  className="px-4 py-2 border rounded-xl font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-xl font-semibold hover:bg-primary-container"
                >
                  Save Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= UNIVERSAL DETAIL VIEW MODAL ================= */}
      {viewDetailModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setViewDetailModal(null)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  {viewDetailModal.type === 'application' && <FileCheck className="w-5 h-5" />}
                  {viewDetailModal.type === 'member' && <Users className="w-5 h-5" />}
                  {viewDetailModal.type === 'inquiry' && <Mail className="w-5 h-5" />}
                  {viewDetailModal.type === 'news' && <Newspaper className="w-5 h-5" />}
                  {viewDetailModal.type === 'audit' && <ShieldCheck className="w-5 h-5" />}
                  {viewDetailModal.type === 'gallery' && <ImageIcon className="w-5 h-5" />}
                </div>
                <div className="truncate">
                  <h3 className="font-bold text-slate-900 text-base leading-tight truncate">
                    {viewDetailModal.type === 'application' && `Application Dossier: ${viewDetailModal.data.docketNo}`}
                    {viewDetailModal.type === 'member' && `Member Record: ${viewDetailModal.data.name}`}
                    {viewDetailModal.type === 'inquiry' && `Communication: ${viewDetailModal.data.docketId}`}
                    {viewDetailModal.type === 'news' && `Circular / Gazette: ${viewDetailModal.data.circularNo || 'Notice'}`}
                    {viewDetailModal.type === 'audit' && `Security Audit Trail Event`}
                    {viewDetailModal.type === 'gallery' && `Photograph Dossier: ${viewDetailModal.data.title}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {viewDetailModal.type === 'application' && 'Secretariat Membership & Chapter Transfer Scrutiny'}
                    {viewDetailModal.type === 'member' && 'Official IIM Bhubaneswar Chapter Register'}
                    {viewDetailModal.type === 'inquiry' && 'Official Regional Secretariat Communication Record'}
                    {viewDetailModal.type === 'news' && 'Official Gazette Circular & Notifications'}
                    {viewDetailModal.type === 'audit' && 'System activity & modification log entry'}
                    {viewDetailModal.type === 'gallery' && 'Archival Chapter Photograph Details & Resolution'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {viewDetailModal.type === 'gallery' && (
                  <button
                    type="button"
                    onClick={() => setViewDetailModal(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition shadow-xs cursor-pointer mr-1"
                    title="Return to Gallery"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-700" />
                    <span>Back to Gallery</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewDetailModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto flex-1 text-slate-800 text-xs sm:text-sm">
              {/* === TYPE: APPLICATION === */}
              {viewDetailModal.type === 'application' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">Docket Number</span>
                      <span className="font-mono font-bold text-slate-900 text-sm sm:text-base">{viewDetailModal.data.docketNo}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Status:</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          viewDetailModal.data.verificationStatus === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : viewDetailModal.data.verificationStatus === 'Ready for Seal'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {viewDetailModal.data.verificationStatus}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Applicant Full Name</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.fullName}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Cadre Sought</span>
                      <span className="font-semibold text-primary text-sm mt-0.5 block">{viewDetailModal.data.cadreSought}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Email Address</span>
                      <a href={`mailto:${viewDetailModal.data.email}`} className="font-medium text-slate-800 hover:text-primary hover:underline text-sm mt-0.5 block truncate">
                        {viewDetailModal.data.email}
                      </a>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Contact Number</span>
                      <a href={`tel:${viewDetailModal.data.phone}`} className="font-medium text-slate-800 hover:text-primary hover:underline text-sm mt-0.5 block">
                        {viewDetailModal.data.phone}
                      </a>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Institution / Corporation</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.organization}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Designation / Post</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.designation || 'Not specified'}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Submission Timestamp</span>
                      <span className="font-medium text-slate-700 text-xs mt-0.5 block">
                        {new Date(viewDetailModal.data.createdAt).toLocaleString(undefined, {
                          dateStyle: 'full',
                          timeStyle: 'medium',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Attached Document */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Attached Credentials / Endorsement Document
                    </span>
                    {viewDetailModal.data.documentsUrl ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                            <Paperclip className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <p className="font-semibold text-slate-900 text-xs truncate">
                              {viewDetailModal.data.documentFileName || `${viewDetailModal.data.docketNo}-credentials`}
                            </p>
                            <p className="text-[10px] text-emerald-600 font-medium">Stored directly in MongoDB Atlas</p>
                          </div>
                        </div>
                        <a
                          href={viewDetailModal.data.documentsUrl}
                          download={viewDetailModal.data.documentFileName || `${viewDetailModal.data.docketNo}-credentials`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white text-xs font-semibold transition shrink-0 inline-flex items-center gap-1.5 justify-center shadow-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Download / View Document</span>
                        </a>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No endorsement file attached with this application.</p>
                    )}
                  </div>

                  {/* Change Status Control inside modal */}
                  <div className="p-4 bg-slate-100/60 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-xs text-slate-800 block">Update Application Status</span>
                      <span className="text-[11px] text-slate-500">Change verification phase in the scrutiny register</span>
                    </div>
                    <select
                      value={viewDetailModal.data.verificationStatus}
                      onChange={(e) => handleUpdateAppStatus(viewDetailModal.data._id, e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="Docs Pending">Docs Pending</option>
                      <option value="HOD Endorsed">HOD Endorsed</option>
                      <option value="Ready for Seal">Ready for Seal</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                </div>
              )}

              {/* === TYPE: MEMBER === */}
              {viewDetailModal.type === 'member' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">Member Code / Roll No</span>
                      <span className="font-mono font-bold text-slate-900 text-sm sm:text-base">{viewDetailModal.data.memberCode}</span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        viewDetailModal.data.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {viewDetailModal.data.status} Member
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Full Name</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.name}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Membership Cadre</span>
                      <span className="font-semibold text-primary text-sm mt-0.5 block">{viewDetailModal.data.category}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Institution / Corporation</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.organization}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">City</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.city}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">State</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.state || 'Odisha'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* === TYPE: INQUIRY === */}
              {viewDetailModal.type === 'inquiry' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">Docket Reference</span>
                      <span className="font-mono font-bold text-slate-900 text-sm sm:text-base">{viewDetailModal.data.docketId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Status:</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          viewDetailModal.data.status === 'Resolved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {viewDetailModal.data.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Sender Name</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.fullName}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Category</span>
                      <span className="font-semibold text-primary text-sm mt-0.5 block capitalize">{viewDetailModal.data.category || 'General'}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Email Address</span>
                      <a href={`mailto:${viewDetailModal.data.email}`} className="font-medium text-slate-800 hover:text-primary hover:underline text-sm mt-0.5 block truncate">
                        {viewDetailModal.data.email}
                      </a>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Contact Number</span>
                      <a href={`tel:${viewDetailModal.data.phone}`} className="font-medium text-slate-800 hover:text-primary hover:underline text-sm mt-0.5 block">
                        {viewDetailModal.data.phone || 'Not provided'}
                      </a>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Affiliated Organization / Institution</span>
                      <span className="font-medium text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.organization}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Subject / Reference</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.subjectRef}</span>
                    </div>
                  </div>

                  {/* Message Body */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Official Message Body</span>
                    <div className="p-3.5 bg-white rounded-lg border border-slate-200 text-slate-800 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans">
                      {viewDetailModal.data.messageBody}
                    </div>
                  </div>

                  {/* Attached File (if any) */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Attached Document / Note
                    </span>
                    {viewDetailModal.data.attachmentUrl ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                            <Paperclip className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <p className="font-semibold text-slate-900 text-xs truncate">
                              {viewDetailModal.data.attachmentFileName || `${viewDetailModal.data.docketId}-attachment`}
                            </p>
                            <p className="text-[10px] text-emerald-600 font-medium">Direct MongoDB Storage</p>
                          </div>
                        </div>
                        <a
                          href={viewDetailModal.data.attachmentUrl}
                          download={viewDetailModal.data.attachmentFileName || `${viewDetailModal.data.docketId}-attachment`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white text-xs font-semibold transition shrink-0 inline-flex items-center gap-1.5 justify-center shadow-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Download / View File</span>
                        </a>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No attachment accompanied this inquiry.</p>
                    )}
                  </div>

                  {/* Change Status */}
                  <div className="p-4 bg-slate-100/60 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-xs text-slate-800 block">Update Inquiry Status</span>
                      <span className="text-[11px] text-slate-500">Mark communication as New, In Progress, or Resolved</span>
                    </div>
                    <select
                      value={viewDetailModal.data.status}
                      onChange={(e) => handleUpdateInquiryStatus(viewDetailModal.data._id, e.target.value)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              )}

              {/* === TYPE: NEWS === */}
              {viewDetailModal.type === 'news' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">Circular Number</span>
                      <span className="font-mono font-bold text-slate-900 text-sm sm:text-base">{viewDetailModal.data.circularNo || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-medium rounded-full text-xs">
                        {viewDetailModal.data.category}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          viewDetailModal.data.isPublished !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {viewDetailModal.data.isPublished !== false ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Title</span>
                      <span className="font-bold text-slate-900 text-sm sm:text-base mt-0.5 block">{viewDetailModal.data.title}</span>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Official Summary</span>
                      <p className="text-slate-700 text-xs sm:text-sm mt-1 leading-relaxed">{viewDetailModal.data.summary}</p>
                    </div>

                    {viewDetailModal.data.content && (
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-slate-400 text-xs font-medium block mb-1">Notice Extended Content</span>
                        <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                          {viewDetailModal.data.content}
                        </div>
                      </div>
                    )}

                    {viewDetailModal.data.attachmentPdfUrl && (
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 truncate">
                          <Paperclip className="w-4 h-4 text-primary shrink-0" />
                          <span className="text-xs font-semibold text-slate-800 truncate">Official PDF Attachment</span>
                        </div>
                        <a
                          href={viewDetailModal.data.attachmentPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-container transition shrink-0 inline-flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open PDF</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* === TYPE: AUDIT LOG === */}
              {viewDetailModal.type === 'audit' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase font-bold tracking-wider block">Logged Administrator</span>
                      <span className="font-bold text-slate-900 text-sm">{viewDetailModal.data.adminName}</span>
                    </div>
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-mono text-xs font-bold rounded">
                      {viewDetailModal.data.action}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">Target Entity</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.targetEntity}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 text-xs font-medium block">IP Address</span>
                      <span className="font-mono text-slate-800 text-sm mt-0.5 block">{viewDetailModal.data.ipAddress || '127.0.0.1'}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 sm:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Timestamp</span>
                      <span className="font-medium text-slate-700 text-xs mt-0.5 block">
                        {new Date(viewDetailModal.data.createdAt).toLocaleString(undefined, {
                          dateStyle: 'full',
                          timeStyle: 'medium',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Activity Details</span>
                    <div className="p-3.5 bg-white rounded-lg border border-slate-200 text-slate-800 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">
                      {viewDetailModal.data.details}
                    </div>
                  </div>
                </div>
              )}
              {viewDetailModal.type === 'gallery' && (
                <div className="p-6 space-y-5">
                  {/* Full Image Preview - Full Cover */}
                  <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-xl overflow-hidden bg-stone-100 border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={viewDetailModal.data.imageUrl}
                      alt={viewDetailModal.data.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/85 text-slate-800 border border-white/60 backdrop-blur-md shadow-xs">
                        {viewDetailModal.data.category}
                      </span>
                    </div>
                    <a
                      href={viewDetailModal.data.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/85 hover:bg-white text-slate-800 text-xs font-semibold backdrop-blur-md border border-white/60 transition shadow-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-primary" />
                      <span>Open Full Size</span>
                    </a>
                  </div>

                  {/* Title & Category Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Photograph Title</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">{viewDetailModal.data.title}</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Category</span>
                      <span className="font-bold text-primary text-sm mt-0.5 block">{viewDetailModal.data.category}</span>
                    </div>
                  </div>

                  {viewDetailModal.data.description && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Archival Description</span>
                      <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        {viewDetailModal.data.description}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">ID: {viewDetailModal.data._id}</span>
              <div className="flex items-center gap-2">
                {viewDetailModal.type === 'gallery' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setViewDetailModal(null)}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-slate-600" />
                      <span>Back to Gallery</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const g = viewDetailModal.data as GalleryItem;
                        setViewDetailModal(null);
                        handleOpenGalleryModal(g);
                      }}
                      className="px-4 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Photograph</span>
                    </button>
                  </>
                )}
                {viewDetailModal.type === 'member' && (
                  <button
                    type="button"
                    onClick={() => {
                      const m = viewDetailModal.data as MemberItem;
                      setViewDetailModal(null);
                      handleOpenMemberModal(m);
                    }}
                    className="px-4 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Member</span>
                  </button>
                )}
                {viewDetailModal.type === 'news' && (
                  <button
                    type="button"
                    onClick={() => {
                      const n = viewDetailModal.data as NewsItem;
                      setViewDetailModal(null);
                      handleOpenNewsModal(n);
                    }}
                    className="px-4 py-2 bg-primary hover:bg-primary-container text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Circular</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewDetailModal(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Loading Secretariat Portal...</p>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingSkeleton />}>
      <AdminPageContent />
    </Suspense>
  );
}
