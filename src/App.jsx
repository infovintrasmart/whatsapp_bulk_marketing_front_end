import { useState, useEffect } from "react";
import Login from "./Login";
import { restoreSession, logout } from "./api";
import { BRAND_NAME } from "./brand";
import { LayoutDashboard, MessageCircle, Users, Menu, X, Megaphone } from "lucide-react";
import MarketingTemplates from "./MarketingTemplates";
import ContactsManager from "./contacts/ContactsManager";
import CampaignManager from "./campaigns/CampaignManager";
import MarketingInbox from "./marketing_inbox/MarketingInbox";
import OverviewDashboard from "./OverviewDashboard";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "marketing", label: "Marketing Templates", icon: Megaphone },
  { id: "contacts", label: "Contacts Manager", icon: Users },
  { id: "campaigns", label: "Campaign Manager", icon: Megaphone },
  { id: "marketing-inbox", label: "Marketing Inbox", icon: MessageCircle },
];

function Dashboard({ admin, onLogout }) {
  const [page, setPage] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const currentTitle = navigation.find((x) => x.id === page)?.label;

  const navigate = (id) => {
    setPage(id);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      {menuOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64
        border-r border-slate-200 bg-white transition-transform
        lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div
          className="flex h-20 items-center justify-between
          border-b border-slate-100 px-6"
        >
          <div>
            <div className="text-xl font-bold tracking-tight">
              {BRAND_NAME}<span className="text-emerald-600">.</span>
            </div>
            <div className="text-xs text-slate-500">Admin Workspace</div>
          </div>
          <button className="lg:hidden" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-1 p-4">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={`flex w-full items-center gap-3 rounded-xl
                px-4 py-3 text-sm font-medium transition ${
                  page === id
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header
          className="flex h-20 items-center justify-between
          border-b border-slate-200 bg-white px-5 lg:px-8"
        >
          <div className="flex items-center gap-4">
            <button className="lg:hidden" onClick={() => setMenuOpen(true)}>
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-xl font-semibold">{currentTitle}</h1>
              <p className="text-xs text-slate-500">
                WhatsApp Marketing · Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 sm:block">
              Live Data
            </span>

            <div className="hidden text-right md:block">
              <p className="text-sm font-semibold text-slate-800">{admin}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
              {admin?.charAt(0).toUpperCase() || "A"}
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 lg:p-8">
          {page === "overview" && <OverviewDashboard navigate={navigate} />}



          {page === "marketing" && <MarketingTemplates />}
          {page === "contacts" && <ContactsManager />}
          {page === "campaigns" && <CampaignManager />}
          {page === "marketing-inbox" && <MarketingInbox />}

        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [admin, setAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;

    restoreSession()
      .then((result) => {
        if (active) setAdmin(result.username);
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");

    try {
      await logout();
      setAdmin(null);
    } catch (error) {
      setLogoutError(error.message || "Logout failed");
    }
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Checking admin session...
      </div>
    );
  }

  if (!admin) {
    return <Login onSuccess={setAdmin} />;
  }

  return (
    <>
      {/* <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-md">
        <span className="text-sm text-slate-600">{admin}</span>
        <button
          onClick={handleLogout}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
        >
          Logout
        </button>
      </div> */}

      {logoutError && (
        <div
          role="alert"
          className="fixed bottom-20 right-4 z-50 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {logoutError}
        </div>
      )}

      <Dashboard admin={admin} onLogout={handleLogout} />
    </>
  );
}
