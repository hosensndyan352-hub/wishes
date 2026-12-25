import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminData, api, ApiError, errorMessage, PublicData } from './api';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ChatbotWidget } from './components/ChatbotWidget';
import { DonorLoginModal } from './components/DonorLoginModal';
import { DonationPayload, DonorView } from './components/DonorView';
import { MainUserView } from './components/MainUserView';
import { Navbar } from './components/Navbar';
import { ActiveView, DonorUser, TransferSource, TransferStatus, Wish, WishStatus } from './types';

const EMPTY_ADMIN_DATA: AdminData = { transferSources: [], transfers: [], orphans: [], donors: [] };

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('main');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  const [data, setData] = useState<PublicData | null>(null);
  const [adminData, setAdminData] = useState<AdminData>(EMPTY_ADMIN_DATA);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [currentDonor, setCurrentDonor] = useState<DonorUser | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setData(await api<PublicData>('/data'));
  }, []);

  const loadAdminData = useCallback(async () => {
    setAdminData(await api<AdminData>('/admin/data'));
  }, []);

  useEffect(() => {
    Promise.all([
      loadData(),
      api<{ donor: DonorUser | null; isAdmin: boolean }>('/auth/me').then((session) => {
        setCurrentDonor(session.donor);
        setIsAdminAuthenticated(session.isAdmin);
      }),
    ]).catch((error) => setLoadError(errorMessage(error)));
  }, [loadData]);

  const handleFulfillWish = (wishId: string) => {
    setSelectedWishId(wishId);
    setActiveView('donor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (activeView !== 'main') {
      setActiveView('main');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogoClick = () => {
    setActiveView('main');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sendCode = async (email: string) => {
    await api('/auth/code', 'POST', { email });
  };

  const verifyCode = async (input: { email: string; code: string; name?: string; backupPhone?: string }) => {
    const { donor } = await api<{ donor: DonorUser }>('/auth/verify', 'POST', input);
    setCurrentDonor(donor);
  };

  const logoutDonor = async () => {
    await api('/auth/logout', 'POST');
    setCurrentDonor(null);
  };

  const submitDonation = async (payload: DonationPayload) => {
    try {
      await api('/donations', 'POST', payload);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setCurrentDonor(null);
      throw error;
    }
    await loadData().catch(() => {});
  };

  const handleAdminError = (error: unknown) => {
    if (error instanceof ApiError && error.status === 401) {
      setIsAdminAuthenticated(false);
      setActiveView('main');
      setIsAdminLoginOpen(true);
    } else {
      window.alert(errorMessage(error));
    }
  };

  const adminAction = async (path: string, method: string, body?: unknown) => {
    try {
      await api(`/admin${path}`, method, body);
      await Promise.all([loadData(), loadAdminData()]);
    } catch (error) {
      handleAdminError(error);
    }
  };

  const openAdminView = () => {
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadAdminData().catch(handleAdminError);
  };

  const handleOpenAdminLogin = () => {
    if (isAdminAuthenticated) {
      openAdminView();
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const handleAdminLogin = async (password: string) => {
    await api('/auth/admin/login', 'POST', { password });
    setIsAdminAuthenticated(true);
    openAdminView();
  };

  const handleAdminLogout = async () => {
    await api('/auth/admin/logout', 'POST').catch(() => {});
    setIsAdminAuthenticated(false);
    setAdminData(EMPTY_ADMIN_DATA);
    setActiveView('main');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!data) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#FCF8F1] px-4 text-sm text-[#57534E]">
        {loadError ?? 'جارٍ التحميل...'}
      </div>
    );
  }

  const { wishes, drawings, stats } = data;

  return (
    <div dir="rtl" className="min-h-screen bg-[#FCF8F1] text-[#2A211B]">
      <Navbar
        onLogoClick={handleLogoClick}
        onNavigateSection={handleNavigateSection}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        currentDonor={currentDonor}
      />

      {activeView === 'main' && (
        <MainUserView
          wishes={wishes}
          drawings={drawings}
          totalFinancialDonations={stats.totalFinancialDonations}
          donatedItemsCount={stats.donatedItemsCount}
          orphansCount={stats.orphansCount}
          currentDonor={currentDonor}
          onFulfillWish={handleFulfillWish}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
          onOpenAdminLogin={handleOpenAdminLogin}
        />
      )}

      {activeView === 'donor' && (
        <DonorView
          wishes={wishes}
          selectedWishId={selectedWishId}
          onSelectWishId={setSelectedWishId}
          transferSources={data.transferSources}
          currentDonor={currentDonor}
          onSendCode={sendCode}
          onVerifyCode={verifyCode}
          onSubmitDonation={submitDonation}
          onBackToMain={handleLogoClick}
        />
      )}

      {activeView === 'admin' && isAdminAuthenticated && (
        <AdminDashboard
          wishes={wishes}
          drawings={drawings}
          transferSources={adminData.transferSources}
          transfers={adminData.transfers}
          orphans={adminData.orphans}
          donors={adminData.donors}
          totalFinancialDonations={stats.totalFinancialDonations}
          donatedItemsCount={stats.donatedItemsCount}
          onAddWish={(wish: Omit<Wish, 'id' | 'paidAmount' | 'status'>) => adminAction('/wishes', 'POST', wish)}
          onUpdateWishStatus={(id: string, status: WishStatus) => adminAction(`/wishes/${id}/status`, 'PATCH', { status })}
          onToggleWishUrgent={(id: string) => adminAction(`/wishes/${id}/urgent`, 'PATCH')}
          onAssignDrawing={(id: string, drawingId: string, thankYouNote: string) =>
            adminAction(`/wishes/${id}/drawing`, 'PATCH', { drawingId, thankYouNote })
          }
          onAddTransferSource={(source: Omit<TransferSource, 'id'>) => adminAction('/sources', 'POST', source)}
          onToggleTransferSource={(id: string) => adminAction(`/sources/${id}`, 'PATCH')}
          onDeleteTransferSource={(id: string) => adminAction(`/sources/${id}`, 'DELETE')}
          onUpdateTransferStatus={(id: string, status: TransferStatus) => adminAction(`/transfers/${id}`, 'PATCH', { status })}
          onLogoutAdmin={handleAdminLogout}
        />
      )}

      <DonorLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSendCode={sendCode}
        onVerifyCode={verifyCode}
        currentDonor={currentDonor}
        onLogout={() => logoutDonor().catch((error) => window.alert(errorMessage(error)))}
      />

      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSubmit={handleAdminLogin}
      />

      <ChatbotWidget activeView={activeView} />
    </div>
  );
}
