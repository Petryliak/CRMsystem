"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  Home, Package, ShoppingCart, CreditCard, BarChart2,
  Users, Truck, PieChart, Settings, Calendar,
  LogOut, Plus, Loader2, Image as ImageIcon,
  Trash2, Briefcase, Printer, X, CheckCircle, XCircle, Menu,
  Check, ArrowRight, ChevronLeft, ChevronRight,
  Shield, Send, Copy, Search, Headset, Phone, Edit, Save,
  RotateCcw, UserPlus, RefreshCw, FilePlus2
} from "lucide-react";

const SUPER_ADMIN_EMAIL = "davidpetrilak4@gmail.com";
const TELEGRAM_BOT_TOKEN = "8786054702:AAG837HCBYkgW2E_UqgJ3YEiEYaW9paNFfA";
const TELEGRAM_CHAT_ID = "1374528287";

const initialShoeSizes = Array.from({ length: 17 }, (_, i) => String(32 + i)).reduce(
  (acc, sz) => ({ ...acc, [sz]: "" }),
  {} as Record<string, string>
);

const CustomSelect = ({ value, onChange, options, placeholder, triggerStyle, dropdownStyle, triggerClassName, wrapperClassName, searchable = false }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((o: any) => o.value === value) || null;
  const filteredOptions = searchable && searchTerm
    ? options.filter((o: any) => o.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  return (
    <div ref={ref} className={wrapperClassName} style={{ position: "relative", width: "100%", minWidth: 0 }}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={triggerClassName}
        style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", userSelect: "none", boxSizing: "border-box", ...triggerStyle }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
          {selectedOption?.image && <img src={selectedOption.image} style={{ width: "24px", height: "24px", borderRadius: "4px", objectFit: "cover", flexShrink: 0 }} alt="" />}
          <span style={{ display: "block", textAlign: "left", lineHeight: "1.3", paddingRight: "8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s", flexShrink: 0, color: "#64748B" }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {isOpen && (
        <div style={{ position: "absolute", top: "calc(100% + 8px)", left: 0, width: "100%", backgroundColor: "#FFF", borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", zIndex: 1000, maxHeight: "300px", overflowY: "auto", padding: "8px", ...dropdownStyle }}>
          {searchable && (
            <div style={{ padding: "0 8px 8px 8px", position: "sticky", top: 0, backgroundColor: "#FFF", zIndex: 10 }}>
              <input
                type="text"
                autoFocus
                placeholder="Пошук..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #CBD5E1", fontSize: "14px", outline: "none" }}
              />
            </div>
          )}
          {filteredOptions.length === 0 && <div style={{ padding: "12px", textAlign: "center", color: "#94A3B8", fontSize: "13px" }}>Немає варіантів</div>}
          {filteredOptions.map((opt: any) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
                setSearchTerm("");
              }}
              style={{ padding: "10px 16px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, color: value === opt.value ? "#1A9682" : "#0F172A", backgroundColor: value === opt.value ? "#F0FDFA" : "transparent", cursor: "pointer", marginBottom: "2px", display: "flex", alignItems: "center", gap: "10px" }}
            >
              {opt.image && <img src={opt.image} style={{ width: "32px", height: "32px", borderRadius: "6px", objectFit: "cover", flexShrink: 0 }} alt="" />}
              <span>{opt.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomCalendar = ({ mode, value, onChange }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dateObj = value ? new Date(value) : new Date();
  const [viewYear, setViewYear] = useState(dateObj.getFullYear());
  const [viewMonth, setViewMonth] = useState(dateObj.getMonth());

  useEffect(() => {
    if (isOpen) {
      const d = value ? new Date(value) : new Date();
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  }, [isOpen, value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const months = ["Січ", "Лют", "Бер", "Кві", "Тра", "Чер", "Лип", "Сер", "Вер", "Жов", "Лис", "Гру"];
  const fullMonths = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
  const formatDisplay = () => {
    if (!value) return "Оберіть дату";
    const d = new Date(value);
    if (mode === "month") return `${fullMonths[d.getMonth()]} ${d.getFullYear()}`;
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  };
  const handlePrev = () => {
    if (mode === "month") setViewYear(viewYear - 1);
    else if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const handleNext = () => {
    if (mode === "month") setViewYear(viewYear + 1);
    else if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };
  const handleMonthSelect = (idx: number) => {
    onChange(`${viewYear}-${String(idx + 1).padStart(2, "0")}`);
    setIsOpen(false);
  };
  const handleDateSelect = (day: number) => {
    onChange(`${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    setIsOpen(false);
  };
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => {
    const day = new Date(y, m, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  return (
    <div ref={ref} style={{ position: "relative", minWidth: 0 }}>
      <div onClick={() => setIsOpen(!isOpen)} className="styled-date-input" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
        <span className="desktop-nowrap">{formatDisplay()}</span>
        <Calendar style={{ width: "16px", height: "16px", color: "#1A9682", flexShrink: 0 }} />
      </div>
      {isOpen && (
        <div style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, width: "280px", backgroundColor: "#FFF", borderRadius: "20px", border: "1px solid #E2E8F0", boxShadow: "0 10px 40px rgba(0,0,0,0.1)", zIndex: 1000, padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <button onClick={handlePrev} style={{ background: "#F1F5F9", border: "none", borderRadius: "8px", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><ChevronLeft size={18} /></button>
            <div style={{ fontWeight: 800, fontSize: "15px" }}>{mode === "month" ? viewYear : `${fullMonths[viewMonth]} ${viewYear}`}</div>
            <button onClick={handleNext} style={{ background: "#F1F5F9", border: "none", borderRadius: "8px", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><ChevronRight size={18} /></button>
          </div>
          {mode === "month" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
              {months.map((m, i) => {
                const isSelected = value === `${viewYear}-${String(i + 1).padStart(2, "0")}`;
                return (
                  <button key={m} onClick={() => handleMonthSelect(i)} style={{ padding: "14px 8px", borderRadius: "12px", border: "none", backgroundColor: isSelected ? "#1A9682" : "transparent", color: isSelected ? "#FFF" : "#0F172A", fontWeight: 700, fontSize: "14px", cursor: "pointer" }}>
                    {m}
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "12px", textAlign: "center" }}>
                {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d) => <div key={d} style={{ fontSize: "12px", fontWeight: 700, color: "#94A3B8" }}>{d}</div>)}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
                {Array.from({ length: getFirstDayOfMonth(viewYear, viewMonth) }).map((_, i) => <div key={`empty-${i}`} />)}
                {Array.from({ length: getDaysInMonth(viewYear, viewMonth) }).map((_, i) => {
                  const day = i + 1;
                  const isSelected = value === `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  return (
                    <button key={day} onClick={() => handleDateSelect(day)} style={{ aspectRatio: "1/1", borderRadius: "10px", border: "none", backgroundColor: isSelected ? "#1A9682" : "transparent", color: isSelected ? "#FFF" : "#0F172A", fontWeight: 700, fontSize: "13px", cursor: "pointer" }}>
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const FormatMoney = ({ amount, showSign }: { amount: number; showSign?: boolean }) => {
  const safeAmount = Number(amount) || 0;
  const formatted = Math.abs(safeAmount).toLocaleString("uk-UA");
  let prefix = "₴";
  if (showSign) prefix = safeAmount > 0 ? "+₴" : safeAmount < 0 ? "-₴" : "₴";
  else if (safeAmount < 0) prefix = "-₴";
  return <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 800, whiteSpace: "nowrap" }}>{prefix}{formatted}</span>;
};

const FormatNumber = ({ num }: { num: number }) => (
  <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700 }}>{(Number(num) || 0).toLocaleString("uk-UA")}</span>
);

interface Product { id: string; name: string; category: string; price: number; cost_price: number; type: "clothing" | "simple" | "shoes"; sizes: Record<string, number>; quantity: number; image_url: string; }
interface Sale {
  id: string; product_id?: string; product_name: string; selected_size?: string; quantity: number;
  total_price: number; cost_price: number; profit: number; customer_name?: string; created_at: string;
  status: string; prepayment: number; ttn: string; employee_name: string; comment?: string;
  is_cod?: boolean; sale_type?: "sale" | "exchange" | "return"; returned_at?: string;
  dropper_id?: string | null; dropper_payout?: number; dropper_paid?: boolean; np_ref?: string;
}
interface Expense { id: string; description: string; category: string; amount: number; created_at: string; }
interface Employee { id: string; name: string; role: string; phone: string; email?: string; password?: string; user_id?: string; }
interface Client { id: string; name: string; phone: string; }
interface Supplier { id: string; name: string; contact: string; }
interface Dropper { id: string; name: string; contact?: string; payout_details?: string; notes?: string; created_at?: string; }
interface DropperPayout { id: string; dropper_id: string; amount: number; comment?: string; paid_at: string; }
interface CartItem { id: string; product_id: string; product_name: string; selected_size: string; quantity: number; price: number; }

const getSaleProfit = (s: Sale) => {
  if (s.status === "Отримано" && s.sale_type !== "return") {
    return s.profit !== undefined ? Number(s.profit) : Number(s.total_price) - Number(s.cost_price);
  }
  return 0;
};

const getSaleTurnover = (s: Sale) => {
  if (s.status === "Отримано" && s.sale_type !== "return") return Number(s.total_price || 0);
  return 0;
};

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Головна");
  const [salesSubTab, setSalesSubTab] = useState<"all" | "waiting" | "received" | "cancelled" | "exchange" | "return" | "cod">("all");
  const [salesSearch, setSalesSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSyncingNp, setIsSyncingNp] = useState(false);

  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState("owner");
  const [businessName, setBusinessName] = useState("Business CRM");
  const [userPlan, setUserPlan] = useState("Пробний період");
  const [paymentDateStr, setPaymentDateStr] = useState("");
  const [daysToPay, setDaysToPay] = useState(0);

  const [filterMode, setFilterMode] = useState<"month" | "date">("month");
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));

  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [droppers, setDroppers] = useState<Dropper[]>([]);
  const [dropperPayouts, setDropperPayouts] = useState<DropperPayout[]>([]);

  const [crmUsersList, setCrmUsersList] = useState<any[]>([]);
  const [adminSearch, setAdminSearch] = useState("");
  const [isTrialExpired, setIsTrialExpired] = useState(false);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isDropperModalOpen, setIsDropperModalOpen] = useState(false);
  const [payoutModalDropper, setPayoutModalDropper] = useState<{ dropper: Dropper; remaining: number } | null>(null);
  const [payoutForm, setPayoutForm] = useState({ amount: "", comment: "" });

  const [npModalGroup, setNpModalGroup] = useState<any | null>(null);
  const [npForm, setNpForm] = useState({
    recipientName: "",
    recipientPhone: "",
    cityRecipient: "",
    recipientAddress: "",
    serviceType: "WarehouseWarehouse",
    weight: "0.5",
    seatsAmount: "1",
  });
  const [isCreatingTtn, setIsCreatingTtn] = useState(false);

  const [exchangeModalSale, setExchangeModalSale] = useState<Sale | null>(null);
  const [exchangeForm, setExchangeForm] = useState({
    product_id: "",
    selected_size: "",
    quantity: "1",
    comment: "",
  });

  const [selectedClientForDetails, setSelectedClientForDetails] = useState<Client | null>(null);
  const [selectedEmployeeForDetails, setSelectedEmployeeForDetails] = useState<Employee | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [selectedSales, setSelectedSales] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [editSaleForm, setEditSaleForm] = useState<any>(null);

  const [productForm, setProductForm] = useState({ name: "", category: "", price: "", costPrice: "", type: "clothing" as "clothing" | "simple" | "shoes", simpleQuantity: "", sizes: { XS: "", S: "", M: "", L: "", XL: "", XXL: "" } as Record<string, any>, shoeSizes: initialShoeSizes as Record<string, any> });
  const [saleForm, setSaleForm] = useState({ product_id: "", selected_size: "", quantity: "1", total_price: "", customer_type: "Роздрібний покупець", customer_name: "", payment_type: "full", prepayment: "", ttn: "", comment: "", dropper_id: "", dropper_payout: "" });
  const [expenseForm, setExpenseForm] = useState({ description: "", category: "Загальні", amount: "", created_at: new Date().toISOString().slice(0, 10) });
  const [employeeForm, setEmployeeForm] = useState({ name: "", role: "", phone: "", email: "", password: "" });
  const [clientForm, setClientForm] = useState({ name: "", phone: "" });
  const [supplierForm, setSupplierForm] = useState({ name: "", contact: "" });
  const [dropperForm, setDropperForm] = useState({ name: "", contact: "", payout_details: "", notes: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isSendingReceipt, setIsSendingReceipt] = useState(false);
  const [receiptSent, setReceiptSent] = useState(false);
  const [selectedPaymentPlan, setSelectedPaymentPlan] = useState("Pro ($5/міс)");
  const receiptInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    checkUserAndFetchData();
    const storedName = localStorage.getItem("business_name");
    if (storedName) setBusinessName(storedName);
  }, []);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel("realtime_updates")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "sales", filter: `user_id=eq.${userId}` }, (payload) => {
        setSales((prev) => (prev.find((s) => s.id === payload.new.id) ? prev : [payload.new as Sale, ...prev]));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "sales", filter: `user_id=eq.${userId}` }, (payload) => {
        setSales((prev) => prev.map((s) => (s.id === payload.new.id ? ({ ...s, ...payload.new } as Sale) : s)));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const checkUserAndFetchData = async () => {
    try {
      const empSession = localStorage.getItem("employee_session");
      if (empSession) {
        const emp = JSON.parse(empSession);
        setUserId(emp.user_id);
        setUserEmail(emp.email || emp.name);
        setUserRole("employee");

        const { data: ownerCrm } = await supabase.from("crm_users").select("*").eq("id", emp.user_id).single();
        if (ownerCrm && ownerCrm.email !== SUPER_ADMIN_EMAIL) {
          const ownerPlan = ownerCrm.plan || "Пробний період";
          const isFreePlan = ownerPlan === "Малий бізнес" || ownerPlan === "Безліміт (Супер-Адмін)";
          const daysPassed = Math.max(0, Math.floor((Date.now() - new Date(ownerCrm.created_at || Date.now()).getTime()) / 86400000));
          if ((daysPassed >= 30 && !isFreePlan) || ownerPlan === "Заблоковано") {
            setIsTrialExpired(true);
            setUserPlan(ownerPlan);
            setLoading(false);
            return;
          }
        }
        await loadDatabaseData(emp.user_id);
        setLoading(false);
        return;
      }

      const { data: authData } = await supabase.auth.getSession();
      if (!authData.session) {
        setLoading(false);
        router.push("/login");
        return;
      }

      const session = authData.session;
      const uEmail = session.user.email || "";
      const checkEmail = uEmail.toLowerCase().trim();
      setUserEmail(uEmail);
      setUserId(session.user.id);
      setUserRole("owner");

      let { data: crmUser } = await supabase.from("crm_users").select("*").eq("email", checkEmail).single();
      if (!crmUser) {
        const savedRef = localStorage.getItem("referral_code");
        const newUser = { id: session.user.id, email: checkEmail, plan: "Пробний період", referral: savedRef || null };
        await supabase.from("crm_users").insert([newUser]);
        crmUser = newUser as any;
      }

      if (crmUser) {
        if (checkEmail === SUPER_ADMIN_EMAIL) {
          setUserPlan("Безліміт (Супер-Адмін)");
          setPaymentDateStr("Необмежено");
          setDaysToPay(999);
        } else {
          const currentPlan = crmUser.plan || "Пробний період";
          setUserPlan(currentPlan);
          const isFreePlan = currentPlan === "Малий бізнес" || currentPlan === "Безліміт (Супер-Адмін)";
          const createdAt = new Date(crmUser.created_at || Date.now());
          const daysPassed = Math.max(0, Math.floor((Date.now() - createdAt.getTime()) / 86400000));
          const nextPayDate = new Date(createdAt);
          nextPayDate.setDate(nextPayDate.getDate() + 30);
          setPaymentDateStr(isFreePlan ? "Необмежено" : nextPayDate.toLocaleDateString("uk-UA"));
          setDaysToPay(isFreePlan ? 999 : Math.max(0, 30 - daysPassed));
          if ((daysPassed >= 30 && !isFreePlan) || currentPlan === "Заблоковано") {
            setIsTrialExpired(true);
            setLoading(false);
            return;
          }
        }
      }

      if (uEmail === SUPER_ADMIN_EMAIL) {
        const { data: allUsers } = await supabase.from("crm_users").select("*").order("created_at", { ascending: false });
        if (allUsers) setCrmUsersList(allUsers);
      }

      await loadDatabaseData(session.user.id);
      setLoading(false);
    } catch {
      setLoading(false);
      router.push("/login");
    }
  };

  const loadDatabaseData = async (uid: string) => {
    const [prodRes, salesRes, expRes, empRes, cliRes, supRes, dropRes, payRes] = await Promise.all([
      supabase.from("products").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("sales").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("expenses").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("employees").select("*").eq("user_id", uid),
      supabase.from("clients").select("*").eq("user_id", uid),
      supabase.from("suppliers").select("*").eq("user_id", uid),
      supabase.from("droppers").select("*").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("dropper_payouts").select("*").eq("user_id", uid).order("paid_at", { ascending: false }),
    ]);
    if (prodRes.data) setProducts(prodRes.data as Product[]);
    if (salesRes.data) setSales(salesRes.data as Sale[]);
    if (expRes.data) setExpenses(expRes.data as Expense[]);
    if (empRes.data) setEmployees(empRes.data as Employee[]);
    if (cliRes.data) setClients(cliRes.data as Client[]);
    if (supRes.data) setSuppliers(supRes.data as Supplier[]);
    if (!dropRes.error && dropRes.data) setDroppers(dropRes.data as Dropper[]);
    if (!payRes.error && payRes.data) setDropperPayouts(payRes.data as DropperPayout[]);
  };

  const restoreStockForSale = async (sale: Sale) => {
    if (!sale.product_id) return;
    const prod = products.find((p) => p.id === sale.product_id);
    if (!prod) return;
    const updatedSizes = { ...(prod.sizes || {}) };
    let updatedQty = prod.quantity || 0;
    if ((prod.type === "clothing" || prod.type === "shoes") && sale.selected_size) {
      updatedSizes[sale.selected_size] = (updatedSizes[sale.selected_size] || 0) + sale.quantity;
      updatedQty += sale.quantity;
    } else {
      updatedQty += sale.quantity;
    }
    await supabase.from("products").update({ sizes: updatedSizes, quantity: updatedQty }).eq("id", prod.id);
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, sizes: updatedSizes, quantity: updatedQty } : p)));
  };

  const handleReturnReceivedGroup = async (group: any) => {
    if (!window.confirm("Оформити повернення (14 днів)? Товар повернеться на склад, а сума зніметься з прибутку.")) return;
    for (const sale of group.items) {
      if (sale.sale_type !== "return") {
        await restoreStockForSale(sale);
      }
    }
    const ids = group.items.map((i: any) => i.id);
    const nowIso = new Date().toISOString();
    const { error } = await supabase.from("sales").update({ status: "Повернення", sale_type: "return", returned_at: nowIso }).in("id", ids);
    if (!error) {
      setSales((prev) => prev.map((s) => (ids.includes(s.id) ? { ...s, status: "Повернення", sale_type: "return", returned_at: nowIso } : s)));
    }
  };

  const handleOpenExchangeModal = (sale: Sale) => {
    const prod = products.find((p) => p.id === sale.product_id);
    const availableSizes = prod?.sizes ? Object.entries(prod.sizes).filter(([_, c]) => c > 0).map(([sz]) => sz) : [];
    setExchangeModalSale(sale);
    setExchangeForm({
      product_id: sale.product_id || "",
      selected_size: availableSizes[0] || sale.selected_size || "",
      quantity: String(sale.quantity || 1),
      comment: `Обмін замовлення ${sale.ttn || sale.id.slice(0, 6)}`,
    });
  };

  const handleConfirmExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exchangeModalSale || !userId) return;
    const targetId = exchangeModalSale.id;
    const prod = products.find((p) => p.id === exchangeForm.product_id) || products.find((p) => p.id === exchangeModalSale.product_id);
    const qty = Math.max(1, Number(exchangeForm.quantity) || 1);

    await restoreStockForSale(exchangeModalSale);
    await supabase.from("sales").update({ status: "Обмін", sale_type: "exchange" }).eq("id", targetId);

    if (prod) {
      const stateSizes = { ...(prod.sizes || {}) };
      let stateQty = prod.quantity || 0;
      if (prod.type === "clothing" || prod.type === "shoes") {
        stateSizes[exchangeForm.selected_size || ""] = (stateSizes[exchangeForm.selected_size || ""] || 0) - qty;
        stateQty = Object.values(stateSizes).reduce((a, b) => Number(a) + Number(b), 0);
      } else {
        stateQty -= qty;
      }
      await supabase.from("products").update({ sizes: stateSizes, quantity: stateQty }).eq("id", prod.id);
      setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, sizes: stateSizes, quantity: stateQty } : p)));
    }

    const newExchangeShipment = {
      user_id: userId,
      product_id: prod?.id || exchangeModalSale.product_id || null,
      product_name: prod?.name || exchangeModalSale.product_name,
      selected_size: exchangeForm.selected_size || null,
      quantity: qty,
      total_price: 0,
      cost_price: Number(prod?.cost_price || 0) * qty,
      profit: 0,
      customer_name: exchangeModalSale.customer_name || "Клієнт",
      status: "Очікує відправки",
      sale_type: "exchange" as const,
      is_cod: Boolean(exchangeModalSale.is_cod),
      prepayment: 0,
      ttn: "",
      comment: exchangeForm.comment || "Обмін — очікує відправки",
      dropper_id: exchangeModalSale.dropper_id || null,
      dropper_payout: 0,
      dropper_paid: false,
      employee_name: exchangeModalSale.employee_name || userEmail,
      created_at: new Date().toISOString(),
    };

    const { data } = await supabase.from("sales").insert([newExchangeShipment]).select();
    const insertedSales = (data ?? []) as Sale[];

    setSales((prev: Sale[]) => {
      const updatedPrev = prev.map((s) =>
        s.id === targetId
          ? ({ ...s, status: "Обмін", sale_type: "exchange" } as Sale)
          : s
      );
      return insertedSales.length > 0 ? [...insertedSales, ...updatedPrev] : updatedPrev;
    });
    setExchangeModalSale(null);
  };

  const handleOpenNpModal = (group: any) => {
    const matchedClient = clients.find((c) => c.name === group.customer_name);
    setNpModalGroup(group);
    setNpForm({
      recipientName: group.customer_name || "",
      recipientPhone: matchedClient?.phone || "",
      cityRecipient: "",
      recipientAddress: "",
      serviceType: "WarehouseWarehouse",
      weight: String(Math.max(0.5, group.items.reduce((s: number, i: Sale) => s + Number(i.quantity || 1) * 0.5, 0))),
      seatsAmount: String(Math.max(1, group.items.length)),
    });
  };

  const handleCreateNpTtn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!npModalGroup) return;
    setIsCreatingTtn(true);
    try {
      const totalRedBox = npModalGroup.is_cod ? Math.max(0, npModalGroup.total_group_price - npModalGroup.total_group_prepayment) : 0;
      const res = await fetch("/api/np/ttn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...npForm,
          cost: Math.max(1, npModalGroup.total_group_price),
          backwardDeliveryMoney: totalRedBox,
          description: npModalGroup.items.map((i: Sale) => `${i.product_name} (${i.quantity} шт.)`).join(", "),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ttn) {
        alert("Помилка створення ТТН: " + (json.error || "Перевірте API ключ Нової Пошти у Vercel."));
        return;
      }
      const ids = npModalGroup.items.map((i: any) => i.id);
      await supabase.from("sales").update({ ttn: json.ttn, np_ref: json.ref || null, status: "В дорозі" }).in("id", ids);
      setSales((prev) => prev.map((s) => (ids.includes(s.id) ? { ...s, ttn: json.ttn, np_ref: json.ref || s.np_ref, status: "В дорозі" } : s)));
      alert(`ТТН створено: ${json.ttn}`);
      setNpModalGroup(null);
    } finally {
      setIsCreatingTtn(false);
    }
  };

  const handleSyncNpStatuses = async () => {
    const activeSales = sales.filter((s) => s.ttn && s.status !== "Отримано" && s.status !== "Повернення");
    if (!activeSales.length) {
      alert("Немає активних ТТН для перевірки.");
      return;
    }
    setIsSyncingNp(true);
    try {
      const ttns = Array.from(new Set(activeSales.map((s) => s.ttn.trim())));
      const res = await fetch("/api/np/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ttns }),
      });
      const json = await res.json();
      if (!res.ok || !json.updates) {
        alert("Помилка синхронізації НП: " + (json.error || "Перевірте налаштування сервера."));
        return;
      }
      for (const upd of json.updates as Array<{ ttn: string; mappedStatus: string }>) {
        const matching = sales.filter((s) => s.ttn?.trim() === upd.ttn && s.status !== upd.mappedStatus);
        if (!matching.length) continue;
        if (upd.mappedStatus === "Відмова") {
          for (const m of matching) {
            if (m.status !== "Відмова" && m.sale_type !== "return") await restoreStockForSale(m);
          }
        }
        const ids = matching.map((m) => m.id);
        await supabase.from("sales").update({ status: upd.mappedStatus }).in("id", ids);
        setSales((prev) => prev.map((s) => (ids.includes(s.id) ? { ...s, status: upd.mappedStatus } : s)));
      }
      alert("Статуси Нової Пошти оновлено!");
    } finally {
      setIsSyncingNp(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Видалити товар?")) return;
    await supabase.from("products").delete().eq("id", id);
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name,
      category: prod.category,
      price: prod.price ? prod.price.toString() : "",
      costPrice: prod.cost_price ? prod.cost_price.toString() : "",
      type: prod.type,
      simpleQuantity: prod.quantity ? prod.quantity.toString() : "",
      sizes: prod.type === "clothing" ? { XS: "", S: "", M: "", L: "", XL: "", XXL: "", ...(prod.sizes || {}) } : { XS: "", S: "", M: "", L: "", XL: "", XXL: "" },
      shoeSizes: prod.type === "shoes" ? { ...initialShoeSizes, ...(prod.sizes || {}) } : initialShoeSizes,
    });
    setImagePreview(prod.image_url || null);
    setIsProductModalOpen(true);
  };

  const handleDeleteSale = async (id: string) => {
    if (!window.confirm("Видалити запис та повернути товар на склад?")) return;
    const saleToDelete = sales.find((s) => s.id === id);
    if (saleToDelete && saleToDelete.status !== "Відмова" && saleToDelete.sale_type !== "return") {
      await restoreStockForSale(saleToDelete);
    }
    await supabase.from("sales").delete().eq("id", id);
    setSales(sales.filter((s) => s.id !== id));
  };

  const handleOpenEdit = (s: Sale) => {
    setEditingSale(s);
    setEditSaleForm({
      id: s.id,
      product_id: s.product_id || "",
      selected_size: s.selected_size || "",
      quantity: s.quantity || 1,
      ttn: s.ttn || "",
      comment: s.comment || "",
      total_price: s.total_price || 0,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX = 500;
        let w = img.width;
        let h = img.height;
        if (w > h) { if (w > MAX) { h *= MAX / w; w = MAX; } }
        else { if (h > MAX) { w *= MAX / h; h = MAX; } }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d")?.drawImage(img, 0, 0, w, h);
        setImagePreview(canvas.toDataURL("image/jpeg", 0.7));
      };
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const isClothing = productForm.type === "clothing";
    const isShoes = productForm.type === "shoes";
    const cleanSizes: Record<string, number> = {};
    if (isClothing) Object.entries(productForm.sizes).forEach(([k, v]) => { cleanSizes[k] = Number(v) || 0; });
    else if (isShoes) Object.entries(productForm.shoeSizes).forEach(([k, v]) => { cleanSizes[k] = Number(v) || 0; });
    const totalQty = isClothing || isShoes ? Object.values(cleanSizes).reduce((a, b) => a + b, 0) : Number(productForm.simpleQuantity) || 0;
    const prodData = { name: productForm.name, category: productForm.category || "Без категорії", price: Number(productForm.price) || 0, cost_price: Number(productForm.costPrice) || 0, type: productForm.type, sizes: isClothing || isShoes ? cleanSizes : {}, quantity: totalQty, image_url: imagePreview || "" };

    if (editingProductId) {
      const { data, error } = await supabase.from("products").update(prodData).eq("id", editingProductId).select();
      if (error) { alert("Помилка: " + error.message); return; }
      if (data) setProducts((prev) => prev.map((p) => (p.id === editingProductId ? ({ ...data[0], ...prodData } as Product) : p)));
    } else {
      const { data, error } = await supabase.from("products").insert([{ user_id: userId, ...prodData }]).select();
      if (error) { alert("Помилка: " + error.message); return; }
      if (data) setProducts((prev) => [data[0] as Product, ...prev]);
    }
    setIsProductModalOpen(false);
    setImagePreview(null);
    setEditingProductId(null);
  };

  const handleSelectProductForSale = (prodId: string) => {
    const selected = products.find((p) => p.id === prodId);
    if (selected) {
      const availableSizes = selected.sizes ? Object.entries(selected.sizes).filter(([_, cnt]) => cnt > 0) : [];
      const initialSize = (selected.type === "clothing" || selected.type === "shoes") && availableSizes.length > 0 ? availableSizes[0][0] : "";
      setSaleForm({ ...saleForm, product_id: prodId, selected_size: initialSize, quantity: "1", total_price: selected.price.toString() });
    }
  };

  const handleSaleQuantityOrSizeChange = (qtyStr: string, sizeStr?: string) => {
    const qty = Number(qtyStr) || 1;
    const currentProd = products.find((p) => p.id === saleForm.product_id);
    setSaleForm({ ...saleForm, quantity: qtyStr, selected_size: sizeStr !== undefined ? sizeStr : saleForm.selected_size, total_price: (currentProd ? currentProd.price * qty : 0).toString() });
  };

  const handleAddToCart = () => {
    if (!saleForm.product_id) return;
    const prod = products.find((p) => p.id === saleForm.product_id);
    if (!prod) return;
    setCartItems([...cartItems, { id: Math.random().toString(36).slice(2, 10), product_id: prod.id, product_name: prod.name, selected_size: saleForm.selected_size, quantity: Number(saleForm.quantity) || 1, price: Number(saleForm.total_price) || 0 }]);
    setSaleForm({ ...saleForm, product_id: "", selected_size: "", quantity: "1", total_price: "" });
  };

  const handleSaveSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const itemsToProcess = [...cartItems];
    if (itemsToProcess.length === 0) {
      if (!saleForm.product_id) { alert("Оберіть товар або додайте товари у список!"); return; }
      itemsToProcess.push({ id: "temp", product_id: saleForm.product_id, product_name: products.find((p) => p.id === saleForm.product_id)?.name || "", selected_size: saleForm.selected_size, quantity: Number(saleForm.quantity) || 1, price: Number(saleForm.total_price) || 0 });
    }

    const totalQtyToSell = itemsToProcess.reduce((sum, item) => sum + item.quantity, 0);
    if (userPlan === "Малий бізнес" || userPlan === "Безкоштовно") {
      const currentMonth = new Date().toISOString().slice(0, 7);
      const salesThisMonthItems = sales.filter((s) => s.created_at.startsWith(currentMonth)).reduce((sum, s) => sum + (Number(s.quantity) || 0), 0);
      if (salesThisMonthItems + totalQtyToSell > 20) {
        alert(`ЛІМІТ ВИЧЕРПАНО! На безкоштовному тарифі доступно максимум 20 речей на місяць.`);
        return;
      }
    }

    const isCod = saleForm.payment_type === "cod";
    const totalPrepayment = isCod ? Number(saleForm.prepayment) || 0 : 0;
    const timestamp = new Date().toISOString();
    const currentEmployeeName = userRole === "employee" ? userEmail : "Власник";
    const newSalesToInsert: any[] = [];
    const productsToUpdateMap = new Map<string, { sizes: Record<string, number>; quantity: number }>();

    for (let i = 0; i < itemsToProcess.length; i++) {
      const item = itemsToProcess[i];
      const prod = products.find((p) => p.id === item.product_id);
      if (!prod) continue;
      const totalCost = Number(prod.cost_price || 0) * item.quantity;
      const state = productsToUpdateMap.get(prod.id) || { sizes: { ...(prod.sizes || {}) }, quantity: prod.quantity || 0 };
      if (prod.type === "clothing" || prod.type === "shoes" || (prod.sizes && Object.keys(prod.sizes).length > 0)) {
        state.sizes[item.selected_size || ""] = (state.sizes[item.selected_size || ""] || 0) - item.quantity;
        state.quantity = Object.values(state.sizes).reduce((a, b) => Number(a) + Number(b), 0);
      } else {
        state.quantity -= item.quantity;
      }
      productsToUpdateMap.set(prod.id, state);

      newSalesToInsert.push({
        user_id: userId,
        product_id: item.product_id,
        product_name: prod.name,
        selected_size: item.selected_size || null,
        quantity: item.quantity,
        total_price: item.price,
        cost_price: totalCost,
        profit: item.price - totalCost,
        customer_name: saleForm.customer_name || "Роздрібний покупець",
        status: "Очікує відправки",
        sale_type: "sale",
        is_cod: isCod,
        prepayment: i === 0 ? totalPrepayment : 0,
        ttn: saleForm.ttn || "",
        comment: saleForm.comment || "",
        dropper_id: saleForm.dropper_id || null,
        dropper_payout: i === 0 ? Number(saleForm.dropper_payout) || 0 : 0,
        dropper_paid: false,
        employee_name: currentEmployeeName,
        created_at: timestamp,
      });
    }

    const { data, error } = await supabase.from("sales").insert(newSalesToInsert).select();
    if (error) { alert("Помилка: " + error.message); return; }
    if (data) {
      setSales((prev) => [...(data as Sale[]), ...prev]);
      for (const [prodId, state] of productsToUpdateMap.entries()) {
        await supabase.from("products").update({ sizes: state.sizes, quantity: state.quantity }).eq("id", prodId);
        setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, sizes: state.sizes, quantity: state.quantity } : p)));
      }
    }
    setIsSaleModalOpen(false);
    setCartItems([]);
    setSaleForm({ product_id: "", selected_size: "", quantity: "1", total_price: "", customer_type: "Роздрібний покупець", customer_name: "", payment_type: "full", prepayment: "", ttn: "", comment: "", dropper_id: "", dropper_payout: "" });
  };

  const handleSaveEditedSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSale || !editSaleForm) return;
    const newProduct = products.find((p) => p.id === editSaleForm.product_id);
    if (!newProduct) return;
    const totalCost = Number(newProduct.cost_price || 0) * Number(editSaleForm.quantity);
    const { error } = await supabase
      .from("sales")
      .update({
        product_id: editSaleForm.product_id,
        product_name: newProduct.name,
        selected_size: editSaleForm.selected_size || null,
        quantity: Number(editSaleForm.quantity),
        total_price: Number(editSaleForm.total_price),
        cost_price: totalCost,
        profit: Number(editSaleForm.total_price) - totalCost,
        ttn: editSaleForm.ttn,
        comment: editSaleForm.comment || "",
      })
      .eq("id", editSaleForm.id);
    if (!error) {
      setSales((prev) =>
        prev.map((s) =>
          s.id === editSaleForm.id
            ? { ...s, product_id: editSaleForm.product_id, product_name: newProduct.name, selected_size: editSaleForm.selected_size || null, quantity: Number(editSaleForm.quantity), total_price: Number(editSaleForm.total_price), cost_price: totalCost, profit: Number(editSaleForm.total_price) - totalCost, ttn: editSaleForm.ttn, comment: editSaleForm.comment || "" }
            : s
        )
      );
      setEditingSale(null);
      setEditSaleForm(null);
    }
  };

  const handleUpdateGroupStatus = async (group: any, newStatus: string) => {
    if (newStatus === "Відмова") {
      if (!window.confirm("Клієнт відмовився? Товари повернуться на склад.")) return;
      for (const sale of group.items) await restoreStockForSale(sale);
    } else if (newStatus === "Отримано") {
      if (!window.confirm("Підтверджуєте отримання посилки?")) return;
    }
    const ids = group.items.map((i: any) => i.id);
    const { error } = await supabase.from("sales").update({ status: newStatus }).in("id", ids);
    if (!error) setSales((prev) => prev.map((s) => (ids.includes(s.id) ? { ...s, status: newStatus } : s)));
  };

  const handleBatchSend = async () => {
    if (!selectedSales.length) return;
    const { error } = await supabase.from("sales").update({ status: "В дорозі" }).in("id", selectedSales);
    if (!error) {
      setSales((prev) => prev.map((s) => (selectedSales.includes(s.id) ? { ...s, status: "В дорозі" } : s)));
      setSelectedSales([]);
    }
  };

  const handleSaveDropper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !dropperForm.name) return;
    const { data, error } = await supabase.from("droppers").insert([{ user_id: userId, ...dropperForm }]).select();
    if (error) { alert("Помилка: " + error.message); return; }
    if (data) setDroppers((prev) => [data[0] as Dropper, ...prev]);
    setDropperForm({ name: "", contact: "", payout_details: "", notes: "" });
    setIsDropperModalOpen(false);
  };

  const handleRecordDropperPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !payoutModalDropper) return;
    const amount = Number(payoutForm.amount) || 0;
    if (amount <= 0) return;
    const { data, error } = await supabase
      .from("dropper_payouts")
      .insert([{ user_id: userId, dropper_id: payoutModalDropper.dropper.id, amount, comment: payoutForm.comment || "Виплата по замовленнях" }])
      .select();
    if (error) { alert("Помилка: " + error.message); return; }
    if (data) setDropperPayouts((prev) => [data[0] as DropperPayout, ...prev]);
    setPayoutModalDropper(null);
    setPayoutForm({ amount: "", comment: "" });
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const { data, error } = await supabase.from("expenses").insert([{ user_id: userId, description: expenseForm.description, category: expenseForm.category, amount: Number(expenseForm.amount) || 0, created_at: new Date(expenseForm.created_at).toISOString() }]).select();
    if (!error && data) setExpenses((prev) => [data[0] as Expense, ...prev]);
    setIsExpenseModalOpen(false);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const { data, error } = await supabase.from("employees").insert([{ user_id: userId, ...employeeForm }]).select();
    if (!error && data) setEmployees((prev) => [...prev, data[0] as Employee]);
    setIsEmployeeModalOpen(false);
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const { data, error } = await supabase.from("clients").insert([{ user_id: userId, ...clientForm }]).select();
    if (!error && data) setClients((prev) => [...prev, data[0] as Client]);
    setIsClientModalOpen(false);
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const { data, error } = await supabase.from("suppliers").insert([{ user_id: userId, ...supplierForm }]).select();
    if (!error && data) setSuppliers((prev) => [...prev, data[0] as Supplier]);
    setIsSupplierModalOpen(false);
  };

  const handleDeleteExpense = async (id: string) => { await supabase.from("expenses").delete().eq("id", id); setExpenses(expenses.filter((e) => e.id !== id)); };
  const handleDeleteEmployee = async (id: string) => { await supabase.from("employees").delete().eq("id", id); setEmployees(employees.filter((e) => e.id !== id)); };
  const handleDeleteClient = async (id: string) => { await supabase.from("clients").delete().eq("id", id); setClients(clients.filter((c) => c.id !== id)); };
  const handleDeleteSupplier = async (id: string) => { await supabase.from("suppliers").delete().eq("id", id); setSuppliers(suppliers.filter((s) => s.id !== id)); };
  const handleChangeUserPlan = async (id: string, newPlan: string) => { await supabase.from("crm_users").update({ plan: newPlan }).eq("id", id); setCrmUsersList(crmUsersList.map((u) => (u.id === id ? { ...u, plan: newPlan } : u))); };
  const handleDeleteCrmUser = async (id: string) => { await supabase.from("crm_users").delete().eq("id", id); setCrmUsersList(crmUsersList.filter((u) => u.id !== id)); };
  const handleExtendSubscription = async (id: string) => { const d = new Date().toISOString(); await supabase.from("crm_users").update({ created_at: d }).eq("id", id); setCrmUsersList(crmUsersList.map((u) => (u.id === id ? { ...u, created_at: d } : u))); };
  const handleLogout = async () => { localStorage.clear(); try { await supabase.auth.signOut(); } catch {} window.location.href = "/login"; };

  const handleSendReceiptToTelegram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptFile) return;
    setIsSendingReceipt(true);
    const formData = new FormData();
    formData.append("chat_id", TELEGRAM_CHAT_ID);
    formData.append("photo", receiptFile);
    formData.append("caption", `💰 ОПЛАТА CRM: ${userEmail} (${selectedPaymentPlan})`);
    try {
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendPhoto`, { method: "POST", body: formData });
      if (res.ok) setReceiptSent(true);
    } finally {
      setIsSendingReceipt(false);
    }
  };

  const handleConfirmFreePlan = async () => {
    const { error } = await supabase.from("crm_users").update({ plan: "Малий бізнес" }).eq("email", userEmail.toLowerCase().trim());
    if (!error) { setUserPlan("Малий бізнес"); setIsTrialExpired(false); }
  };

  const visibleSales = userRole === "employee" ? sales.filter((s) => s.employee_name === userEmail) : sales;
  const visibleExpenses = userRole === "employee" ? [] : expenses;

  const filteredSales = visibleSales.filter((s) => {
    if (!s.created_at) return true;
    if (filterMode === "month") return s.created_at.slice(0, 7) === selectedMonth;
    return s.created_at.slice(0, 10) === selectedDate;
  });

  const groupedSalesData = useMemo(() => {
    const groups = new Map<string, any>();
    filteredSales.forEach((s) => {
      const timeKey = s.created_at ? s.created_at.substring(0, 16) : "unknown";
      const key = s.ttn ? `ttn_${s.ttn}` : `time_${timeKey}_${s.customer_name || "retail"}_${s.sale_type === "exchange" && s.status === "Очікує відправки" ? s.id : ""}`;
      if (!groups.has(key)) {
        groups.set(key, {
          id: key,
          main_status: s.status,
          sale_type: s.sale_type || "sale",
          is_cod: Boolean(s.is_cod || Number(s.prepayment || 0) > 0),
          customer_name: s.customer_name,
          ttn: s.ttn,
          comment: s.comment || "",
          created_at: s.created_at,
          total_group_price: 0,
          total_group_prepayment: 0,
          items: [],
        });
      }
      const g = groups.get(key);
      g.items.push(s);
      g.total_group_price += Number(s.total_price || 0);
      g.total_group_prepayment += Number(s.prepayment || 0);
      if (s.comment && !g.comment) g.comment = s.comment;
    });

    return Array.from(groups.values())
      .filter((g) => {
        if (salesSubTab === "waiting" && g.main_status !== "Очікує відправки" && g.main_status !== "В дорозі") return false;
        if (salesSubTab === "received" && g.main_status !== "Отримано") return false;
        if (salesSubTab === "cancelled" && g.main_status !== "Відмова") return false;
        if (salesSubTab === "exchange" && g.main_status !== "Обмін" && g.sale_type !== "exchange") return false;
        if (salesSubTab === "return" && g.main_status !== "Повернення" && g.sale_type !== "return") return false;
        if (salesSubTab === "cod" && !g.is_cod) return false;

        if (salesSearch.trim()) {
          const q = salesSearch.toLowerCase().trim();
          const matchTtn = (g.ttn || "").toLowerCase().includes(q);
          const matchClient = (g.customer_name || "").toLowerCase().includes(q);
          const matchComment = (g.comment || "").toLowerCase().includes(q);
          const matchProduct = g.items.some((i: Sale) => (i.product_name || "").toLowerCase().includes(q));
          return matchTtn || matchClient || matchComment || matchProduct;
        }
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [filteredSales, salesSubTab, salesSearch]);

  const successfulSales = filteredSales.filter((s) => s.status !== "Відмова" && s.sale_type !== "return");
  const filteredExpenses = visibleExpenses.filter((e) => (filterMode === "month" ? e.created_at.slice(0, 7) === selectedMonth : e.created_at.slice(0, 10) === selectedDate));
  const filteredInventoryProducts = products.filter((p) => p.name.toLowerCase().includes(productSearch.toLowerCase()));

  const totalTurnover = filteredSales.reduce((acc, s) => acc + getSaleTurnover(s), 0);
  const totalGrossProfit = filteredSales.reduce((acc, s) => acc + getSaleProfit(s), 0);
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + Number(e.amount || 0), 0);
  const netProfit = totalGrossProfit - totalExpenses;
  const totalItemsSold = successfulSales.reduce((acc, s) => acc + (Number(s.quantity) || 0), 0);
  const totalInventoryRetail = products.reduce((acc, p) => acc + p.price * (p.quantity || 0), 0);
  const totalInventoryCost = products.reduce((acc, p) => acc + (p.cost_price || 0) * (p.quantity || 0), 0);

  const chartPoints = useMemo(() => {
    const days = ["Неділя", "Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота"];
    return Array.from({ length: 7 }, (_, idx) => {
      const i = 6 - idx;
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayProfit =
        visibleSales.filter((s) => s.created_at.startsWith(dateStr)).reduce((acc, s) => acc + getSaleProfit(s), 0) -
        visibleExpenses.filter((e) => e.created_at.startsWith(dateStr)).reduce((acc, e) => acc + Number(e.amount || 0), 0);
      return { label: days[d.getDay()], date: d.getDate(), val: dayProfit > 0 ? dayProfit : 0 };
    });
  }, [visibleSales, visibleExpenses]);
  const maxVal = Math.max(...chartPoints.map((p) => p.val), 100);

  const allMenuItems = [
    { name: "Головна", icon: Home },
    { name: "Склад", icon: Package },
    { name: "Продажі", icon: ShoppingCart },
    { name: "Дропери", icon: UserPlus },
    { name: "Витрати", icon: CreditCard },
    { name: "Звіти", icon: BarChart2 },
    { name: "Співробітники", icon: Briefcase },
    { name: "Клієнти", icon: Users },
    { name: "Постачальники", icon: Truck },
    { name: "Аналітика", icon: PieChart },
    { name: "Налаштування", icon: Settings },
    { name: "Підтримка", icon: Headset },
  ];
  if (userEmail === SUPER_ADMIN_EMAIL) allMenuItems.splice(11, 0, { name: "Супер-Адмін", icon: Shield });
  const menuItems = userRole === "employee" ? allMenuItems.filter((i) => ["Головна", "Склад", "Продажі", "Клієнти", "Аналітика", "Налаштування", "Підтримка"].includes(i.name)) : allMenuItems;

  if (loading) return <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}><Loader2 className="animate-spin" /></div>;

  if (isTrialExpired) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", background: "#F8FAFC" }}>
        <div className="card" style={{ maxWidth: "480px", width: "100%" }}>
          <h2 style={{ fontWeight: 800, marginBottom: "12px" }}>Оплата підписки</h2>
          <p style={{ color: "#64748B", marginBottom: "16px" }}>Картка: <b>5355 2800 6269 8194</b> (Петриляк Давид)</p>
          <button onClick={() => { navigator.clipboard.writeText("5355280062698194"); alert("Скопійовано!"); }} className="btn-secondary" style={{ marginBottom: "16px" }}><Copy size={14} /> Копіювати картку</button>
          <form onSubmit={handleSendReceiptToTelegram}>
            <input type="file" accept="image/*" ref={receiptInputRef} onChange={(e) => setReceiptFile(e.target.files?.[0] || null)} style={{ marginBottom: "12px" }} />
            <button type="submit" disabled={isSendingReceipt || !receiptFile} className="btn-primary">{receiptSent ? "Надіслано!" : "Надіслати квитанцію"}</button>
          </form>
          <button onClick={handleConfirmFreePlan} className="btn-secondary" style={{ marginTop: "12px" }}>Перейти на Безкоштовний (20 шт/міс)</button>
          <button onClick={handleLogout} className="btn-danger" style={{ marginTop: "12px" }}>Вийти</button>
        </div>
      </div>
    );
  }

  const selectedProduct = products.find((p) => p.id === saleForm.product_id);
  const exchangeProduct = products.find((p) => p.id === exchangeForm.product_id);

  return (
    <div className="app-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        .app-container { display: flex; min-height: 100vh; background-color: #F8FAFC; color: #0F172A; font-family: 'Inter', system-ui, sans-serif; overflow-x: hidden; }
        .sidebar { width: 240px; background-color: #FFF; border-right: 1px solid #E2E8F0; display: flex; flex-direction: column; justify-content: space-between; padding: 16px; flex-shrink: 0; }
        .main-content { flex: 1; display: flex; flex-direction: column; overflow-x: hidden; width: 100%; }
        .header { height: 72px; background-color: #FFF; border-bottom: 1px solid #E2E8F0; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; position: sticky; top: 0; z-index: 10; }
        .page-container { padding: 24px 28px; display: flex; flex-direction: column; gap: 24px; }
        .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .card { background-color: #FFF; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); padding: 24px; border: 1px solid #F1F5F9; }
        .modal-overlay-fixed { position: fixed; inset: 0; background-color: rgba(15,23,42,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 16px; }
        .modal-box-fixed { background-color: #FFF; border-radius: 24px; width: 100%; max-width: 580px; padding: 32px; max-height: 90vh; overflow-y: auto; }
        .table-responsive { width: 100%; overflow-x: auto; }
        .table-row { border-bottom: 1px solid #F8FAFC; }
        .table-cell { padding: 14px 12px; vertical-align: middle; }
        .table-head-cell { border-bottom: 2px solid #F1F5F9; font-weight: 600; color: #64748B; padding: 12px; }
        .styled-date-input { padding: 10px 14px; border-radius: 12px; border: 1px solid #E2E8F0; font-size: 14px; font-weight: 700; color: #0F172A; background-color: #FFF; cursor: pointer; }
        .subtab-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
        .subtab-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #E2E8F0; background: #F8FAFC; color: #475569; font-size: 13px; font-weight: 700; cursor: pointer; }
        .subtab-btn.active { background: #1A9682; color: #FFF; border-color: #1A9682; }
        .btn-primary { background: #1A9682; color: #FFF; border: none; padding: 10px 16px; border-radius: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-secondary { background: #F1F5F9; color: #0F172A; border: 1px solid #E2E8F0; padding: 10px 14px; border-radius: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
        .btn-danger { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; padding: 10px 14px; border-radius: 12px; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .menu-toggle { display: none; }
        .mobile-overlay { display: none; }
        @media (max-width: 1024px) { .grid-4 { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) {
          .sidebar { position: fixed; height: 100vh; transform: translateX(-100%); z-index: 40; transition: transform 0.25s; }
          .sidebar.open { transform: translateX(0); }
          .mobile-overlay.open { display: block; position: fixed; inset: 0; background: rgba(15,23,42,0.4); z-index: 30; }
          .menu-toggle { display: block; background: transparent; border: none; cursor: pointer; }
          .grid-4, .grid-3, .grid-2 { grid-template-columns: 1fr; }
          .page-container { padding: 16px; }
        }
      `}</style>

      <div className={`mobile-overlay ${isMobileMenuOpen ? "open" : ""}`} onClick={() => setIsMobileMenuOpen(false)} />

      <aside className={`sidebar ${isMobileMenuOpen ? "open" : ""}`}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", marginBottom: "20px" }}>
            <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg, #10B981, #047857)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 900 }}>PD</div>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: "16px", margin: 0 }}>Price Drop</h1>
              <p style={{ fontSize: "12px", color: "#64748B", margin: 0 }}>{businessName}</p>
            </div>
          </div>
          <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;
              return (
                <button key={item.name} onClick={() => { setActiveTab(item.name); setIsMobileMenuOpen(false); }} style={{ display: "flex", alignItems: "center", gap: "12px", width: "100%", padding: "10px 14px", borderRadius: "12px", fontSize: "14px", fontWeight: isActive ? 700 : 500, border: "none", cursor: "pointer", backgroundColor: isActive ? "#F0FDFA" : "transparent", color: isActive ? "#0D9488" : "#475569", textAlign: "left" }}>
                  <Icon size={18} /><span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: "12px" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, marginBottom: "8px", overflow: "hidden", textOverflow: "ellipsis" }}>{userEmail}</div>
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "8px", color: "#EF4444", background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>
            <LogOut size={16} /> Вийти
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button className="menu-toggle" onClick={() => setIsMobileMenuOpen(true)}><Menu size={24} /></button>
            <h2 style={{ fontSize: "22px", fontWeight: 800, margin: 0 }}>{activeTab}</h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <CustomSelect value={filterMode} onChange={setFilterMode} options={[{ value: "month", label: "За місяць" }, { value: "date", label: "За день" }]} triggerStyle={{ padding: "10px 14px", borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "14px", fontWeight: 700, backgroundColor: "#FFF" }} />
            <CustomCalendar mode={filterMode} value={filterMode === "month" ? selectedMonth : selectedDate} onChange={(v: string) => (filterMode === "month" ? setSelectedMonth(v) : setSelectedDate(v))} />
          </div>
        </header>

        <div className="page-container">
          {activeTab === "Головна" && (
            <>
              <div className="grid-4">
                <div className="card"><p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>Чистий прибуток</p><h3 style={{ fontSize: "28px", margin: "6px 0 0" }}><FormatMoney amount={netProfit} /></h3></div>
                <div className="card"><p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>Оборот</p><h3 style={{ fontSize: "28px", margin: "6px 0 0" }}><FormatMoney amount={totalTurnover} /></h3></div>
                <div className="card"><p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>Продажі (позицій)</p><h3 style={{ fontSize: "28px", margin: "6px 0 0" }}><FormatNumber num={totalItemsSold} /> шт.</h3></div>
                <div className="card"><p style={{ fontSize: "13px", color: "#64748B", margin: 0 }}>Товарів на складі</p><h3 style={{ fontSize: "28px", margin: "6px 0 0" }}><FormatNumber num={products.reduce((a, b) => a + (Number(b.quantity) || 0), 0)} /> шт.</h3></div>
              </div>
              <div className="card">
                <h3 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "16px" }}>Динаміка прибутку (7 днів)</h3>
                <svg viewBox="0 0 500 210" style={{ width: "100%", height: "210px" }}>
                  {chartPoints.map((pt, idx) => {
                    const barW = 40;
                    const gap = (500 - 7 * barW) / 8;
                    const h = maxVal > 0 ? (pt.val / maxVal) * 140 : 0;
                    const x = gap + idx * (barW + gap);
                    const y = 170 - h;
                    return (
                      <g key={idx}>
                        <rect x={x} y={y} width={barW} height={h} rx="6" fill="#10B981" />
                        <text x={x + barW / 2} y="190" textAnchor="middle" fontSize="10" fill="#64748B">{pt.label.slice(0, 3)}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </>
          )}

          {activeTab === "Продажі" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "12px", padding: "8px 14px", minWidth: "280px", flex: 1, maxWidth: "420px" }}>
                  <Search size={18} color="#94A3B8" />
                  <input value={salesSearch} onChange={(e) => setSalesSearch(e.target.value)} placeholder="Пошук по ТТН, назві, клієнту..." style={{ border: "none", background: "transparent", outline: "none", width: "100%", fontSize: "14px" }} />
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button onClick={handleSyncNpStatuses} disabled={isSyncingNp} className="btn-secondary">
                    <RefreshCw size={16} className={isSyncingNp ? "animate-spin" : ""} /> {isSyncingNp ? "Перевірка НП..." : "Статуси НП"}
                  </button>
                  <button onClick={() => setIsSaleModalOpen(true)} className="btn-primary"><Plus size={18} /> Продати</button>
                </div>
              </div>

              <div className="subtab-bar">
                {[
                  { id: "all", label: "Усі" },
                  { id: "waiting", label: "Очікує відправки / В дорозі" },
                  { id: "received", label: "Отримано" },
                  { id: "cancelled", label: "Відмова" },
                  { id: "exchange", label: "Обмін" },
                  { id: "return", label: "Повернення" },
                  { id: "cod", label: "Накладений платіж" },
                ].map((t) => (
                  <button key={t.id} onClick={() => setSalesSubTab(t.id as any)} className={`subtab-btn ${salesSubTab === t.id ? "active" : ""}`}>
                    {t.label}
                  </button>
                ))}
              </div>

              {selectedSales.length > 0 && (
                <div style={{ padding: "12px 16px", backgroundColor: "#EFF6FF", borderRadius: "12px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 700, color: "#1E3A8A" }}>Обрано товарів: {selectedSales.length}</span>
                  <button onClick={handleBatchSend} className="btn-primary" style={{ backgroundColor: "#3B82F6" }}><Truck size={16} /> Відправити вибрані</button>
                </div>
              )}

              <div className="table-responsive">
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", minWidth: "820px" }}>
                  <thead>
                    <tr>
                      <th className="table-head-cell" style={{ width: "36px" }} />
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Клієнт / Статус</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Товари / Коментар</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>ТТН / Дата</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Сума</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Дії</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }} />
                    </tr>
                  </thead>
                  <tbody>
                    {groupedSalesData.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: "center", padding: "24px", color: "#94A3B8" }}>Записів не знайдено</td></tr>
                    )}
                    {groupedSalesData.map((group: any) => (
                      <tr key={group.id} className="table-row">
                        <td className="table-cell">
                          {group.main_status === "Очікує відправки" && (
                            <input
                              type="checkbox"
                              checked={group.items.every((i: any) => selectedSales.includes(i.id))}
                              onChange={(e) => {
                                const ids = group.items.map((i: any) => i.id);
                                setSelectedSales(e.target.checked ? Array.from(new Set([...selectedSales, ...ids])) : selectedSales.filter((id) => !ids.includes(id)));
                              }}
                            />
                          )}
                        </td>
                        <td className="table-cell">
                          <div style={{ fontWeight: 700 }}>{group.customer_name || "Роздрібний покупець"}</div>
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
                            <span style={{ fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", background: group.main_status === "Повернення" ? "#FEF3C7" : group.main_status === "Отримано" ? "#ECFDF5" : "#EFF6FF", color: group.main_status === "Повернення" ? "#B45309" : group.main_status === "Отримано" ? "#059669" : "#2563EB" }}>
                              {group.main_status}
                            </span>
                            {group.sale_type === "exchange" && <span style={{ fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", background: "#EEF2FF", color: "#4F46E5" }}>Обмін</span>}
                            {group.is_cod && <span style={{ fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", background: "#F0FDFA", color: "#0D9488" }}>Накладений платіж</span>}
                          </div>
                        </td>
                        <td className="table-cell">
                          {group.items.map((item: Sale) => (
                            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                              <span><b>{item.product_name}</b> {item.selected_size ? `(${item.selected_size})` : ""} × {item.quantity} шт.</span>
                              <div style={{ display: "flex", gap: "6px" }}>
                                <button onClick={() => handleOpenEdit(item)} style={{ border: "none", background: "none", color: "#3B82F6", cursor: "pointer" }} title="Редагувати"><Edit size={15} /></button>
                                {item.sale_type !== "return" && (
                                  <button onClick={() => handleOpenExchangeModal(item)} style={{ border: "none", background: "none", color: "#4F46E5", cursor: "pointer" }} title="Обмін розміру/товару"><RotateCcw size={15} /></button>
                                )}
                              </div>
                            </div>
                          ))}
                          {group.comment && <div style={{ fontSize: "12px", color: "#64748B", marginTop: "6px", fontStyle: "italic" }}>💬 {group.comment}</div>}
                        </td>
                        <td className="table-cell">
                          <div style={{ fontFamily: "monospace", fontWeight: 700 }}>{group.ttn || "—"}</div>
                          <div style={{ fontSize: "12px", color: "#64748B" }}>{new Date(group.created_at).toLocaleDateString("uk-UA")}</div>
                        </td>
                        <td className="table-cell">
                          <FormatMoney amount={group.total_group_price} />
                          {group.total_group_prepayment > 0 && <div style={{ fontSize: "12px", color: "#0D9488" }}>Перед: <FormatMoney amount={group.total_group_prepayment} /></div>}
                        </td>
                        <td className="table-cell">
                          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                            {!group.ttn && (
                              <button onClick={() => handleOpenNpModal(group)} className="btn-secondary" style={{ padding: "6px 10px", fontSize: "12px" }}><FilePlus2 size={14} /> ТТН НП</button>
                            )}
                            {group.main_status === "Очікує відправки" && (
                              <button onClick={() => handleUpdateGroupStatus(group, "В дорозі")} className="btn-primary" style={{ padding: "6px 10px", fontSize: "12px", background: "#3B82F6" }}><Truck size={14} /> Відправити</button>
                            )}
                            {group.main_status === "В дорозі" && (
                              <>
                                <button onClick={() => handleUpdateGroupStatus(group, "Отримано")} className="btn-primary" style={{ padding: "6px 10px", fontSize: "12px", background: "#10B981" }}><CheckCircle size={14} /> Отримано</button>
                                <button onClick={() => handleUpdateGroupStatus(group, "Відмова")} className="btn-danger" style={{ padding: "6px 10px", fontSize: "12px" }}><XCircle size={14} /> Відмова</button>
                              </>
                            )}
                            {(group.main_status === "В дорозі" || group.main_status === "Отримано" || group.main_status === "Обмін") && group.sale_type !== "return" && (
                              <button onClick={() => handleReturnReceivedGroup(group)} className="btn-secondary" style={{ padding: "6px 10px", fontSize: "12px" }}><RotateCcw size={14} /> Повернення</button>
                            )}
                          </div>
                        </td>
                        <td className="table-cell" style={{ textAlign: "right" }}>
                          {userRole === "owner" && (
                            <button onClick={() => group.items.forEach((i: Sale) => handleDeleteSale(i.id))} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={17} /></button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Дропери" && userRole === "owner" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <div>
                  <h3 style={{ fontSize: "18px", fontWeight: 800, margin: 0 }}>Дропери та виплати</h3>
                  <p style={{ fontSize: "13px", color: "#64748B", margin: "4px 0 0" }}>Звіт по продажах кожного дропа, суми до виплати та історія оплат</p>
                </div>
                <button onClick={() => setIsDropperModalOpen(true)} className="btn-primary"><Plus size={18} /> Зареєструвати дропа</button>
              </div>

              <div className="table-responsive">
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", minWidth: "740px" }}>
                  <thead>
                    <tr>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Дропер / Контакт</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Реквізити</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }}>Продажів</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }}>Нараховано</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }}>Виплачено</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }}>Залишок</th>
                      <th className="table-head-cell" style={{ textAlign: "right" }}>Дія</th>
                    </tr>
                  </thead>
                  <tbody>
                    {droppers.length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: "center", padding: "24px", color: "#94A3B8" }}>Ще немає зареєстрованих дроперів</td></tr>
                    )}
                    {droppers.map((d) => {
                      const dSales = sales.filter((s) => s.dropper_id === d.id && s.status !== "Відмова" && s.sale_type !== "return");
                      const accrued = dSales.reduce((sum, s) => sum + Number(s.dropper_payout || 0), 0);
                      const paid = dropperPayouts.filter((p) => p.dropper_id === d.id).reduce((sum, p) => sum + Number(p.amount || 0), 0);
                      const remaining = Math.max(0, accrued - paid);
                      return (
                        <tr key={d.id} className="table-row">
                          <td className="table-cell"><b>{d.name}</b><div style={{ fontSize: "12px", color: "#64748B" }}>{d.contact || "—"}</div></td>
                          <td className="table-cell" style={{ fontSize: "12px", color: "#475569" }}>{d.payout_details || "—"}</td>
                          <td className="table-cell" style={{ textAlign: "right", fontWeight: 700 }}>{dSales.length}</td>
                          <td className="table-cell" style={{ textAlign: "right" }}><FormatMoney amount={accrued} /></td>
                          <td className="table-cell" style={{ textAlign: "right", color: "#059669" }}><FormatMoney amount={paid} /></td>
                          <td className="table-cell" style={{ textAlign: "right", color: remaining > 0 ? "#DC2626" : "#64748B" }}><FormatMoney amount={remaining} /></td>
                          <td className="table-cell" style={{ textAlign: "right" }}>
                            <button onClick={() => { setPayoutModalDropper({ dropper: d, remaining }); setPayoutForm({ amount: remaining > 0 ? String(remaining) : "", comment: "" }); }} className="btn-primary" style={{ padding: "6px 12px", fontSize: "12px" }}>
                              Виплатити
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Склад" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Пошук товару..." style={{ padding: "10px 14px", borderRadius: "12px", border: "1px solid #E2E8F0", minWidth: "240px" }} />
                {userRole === "owner" && <button onClick={() => { setEditingProductId(null); setImagePreview(null); setIsProductModalOpen(true); }} className="btn-primary"><Plus size={18} /> Додати</button>}
              </div>
              <div className="table-responsive">
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", minWidth: "600px" }}>
                  <thead>
                    <tr>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Фото</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Назва</th>
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Ціна</th>
                      {userRole === "owner" && <th className="table-head-cell" style={{ textAlign: "left" }}>Собівартість</th>}
                      <th className="table-head-cell" style={{ textAlign: "left" }}>Залишок</th>
                      {userRole === "owner" && <th className="table-head-cell" style={{ textAlign: "right" }}>Дії</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventoryProducts.map((prod) => (
                      <tr key={prod.id} className="table-row">
                        <td className="table-cell">{prod.image_url ? <img src={prod.image_url} onClick={() => setZoomedImage(prod.image_url)} style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "8px", cursor: "pointer" }} alt="" /> : <ImageIcon size={20} />}</td>
                        <td className="table-cell" style={{ fontWeight: 700 }}>{prod.name}</td>
                        <td className="table-cell"><FormatMoney amount={prod.price} /></td>
                        {userRole === "owner" && <td className="table-cell"><FormatMoney amount={prod.cost_price || 0} /></td>}
                        <td className="table-cell" style={{ fontWeight: 800, color: "#0D9488" }}>{prod.quantity} шт.</td>
                        {userRole === "owner" && (
                          <td className="table-cell" style={{ textAlign: "right" }}>
                            <button onClick={() => handleEditProduct(prod)} style={{ border: "none", background: "none", color: "#3B82F6", cursor: "pointer" }}><Edit size={17} /></button>
                            <button onClick={() => handleDeleteProduct(prod.id)} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={17} /></button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "Витрати" && userRole === "owner" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontWeight: 800 }}>Витрати</h3>
                <button onClick={() => setIsExpenseModalOpen(true)} className="btn-primary"><Plus size={18} /> Внести</button>
              </div>
              {filteredExpenses.map((e) => (
                <div key={e.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
                  <div><b>{e.description}</b> <span style={{ color: "#64748B", fontSize: "12px" }}>({e.category})</span></div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}><FormatMoney amount={-e.amount} /><button onClick={() => handleDeleteExpense(e.id)} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={16} /></button></div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Звіти" && userRole === "owner" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ margin: 0, fontWeight: 800 }}>Звіт за {filterMode === "month" ? selectedMonth : selectedDate}</h3>
                <button onClick={() => window.print()} className="btn-secondary"><Printer size={16} /> Друк / PDF</button>
              </div>
              <div className="grid-4">
                <div>Оборот: <b><FormatMoney amount={totalTurnover} /></b></div>
                <div>Продано: <b>{totalItemsSold} шт.</b></div>
                <div>Витрати: <b><FormatMoney amount={totalExpenses} /></b></div>
                <div>Результат: <b><FormatMoney amount={netProfit} showSign /></b></div>
              </div>
            </div>
          )}

          {activeTab === "Співробітники" && userRole === "owner" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontWeight: 800 }}>Співробітники</h3>
                <button onClick={() => setIsEmployeeModalOpen(true)} className="btn-primary"><Plus size={18} /> Додати</button>
              </div>
              {employees.map((emp) => (
                <div key={emp.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
                  <div><b>{emp.name}</b> — {emp.role} ({emp.email})</div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => setSelectedEmployeeForDetails(emp)} className="btn-secondary" style={{ padding: "6px 10px", fontSize: "12px" }}>Звіт</button>
                    <button onClick={() => handleDeleteEmployee(emp.id)} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Клієнти" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontWeight: 800 }}>Клієнти</h3>
                <button onClick={() => setIsClientModalOpen(true)} className="btn-primary"><Plus size={18} /> Додати</button>
              </div>
              {clients.map((c) => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
                  <div><b>{c.name}</b> — {c.phone}</div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => setSelectedClientForDetails(c)} className="btn-secondary" style={{ padding: "6px 10px", fontSize: "12px" }}>Історія</button>
                    {userRole === "owner" && <button onClick={() => handleDeleteClient(c.id)} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={16} /></button>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Постачальники" && userRole === "owner" && (
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                <h3 style={{ margin: 0, fontWeight: 800 }}>Постачальники</h3>
                <button onClick={() => setIsSupplierModalOpen(true)} className="btn-primary"><Plus size={18} /> Додати</button>
              </div>
              {suppliers.map((s) => (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
                  <div><b>{s.name}</b> — {s.contact}</div>
                  <button onClick={() => handleDeleteSupplier(s.id)} style={{ border: "none", background: "none", color: "#EF4444", cursor: "pointer" }}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Аналітика" && (
            <div className="card grid-2">
              <div>Середній чек: <b><FormatMoney amount={successfulSales.length ? totalTurnover / successfulSales.length : 0} /></b></div>
              <div>Маржинальність: <b>{totalTurnover ? ((totalGrossProfit / totalTurnover) * 100).toFixed(1) : "0"}%</b></div>
            </div>
          )}

          {activeTab === "Налаштування" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Налаштування</h3>
              <p>Акаунт: <b>{userEmail}</b> | Тариф: <b>{userPlan}</b> | До оплати: <b>{paymentDateStr}</b> ({daysToPay} дн.)</p>
              <p style={{ fontSize: "13px", color: "#64748B" }}>Склад (роздріб): <b><FormatMoney amount={totalInventoryRetail} /></b> | Собівартість: <b><FormatMoney amount={totalInventoryCost} /></b></p>
              {userRole === "owner" && <button onClick={() => setIsTrialExpired(true)} className="btn-secondary">Екран оплати</button>}
            </div>
          )}

          {activeTab === "Підтримка" && (
            <div className="card" style={{ textAlign: "center" }}>
              <Headset size={32} color="#10B981" />
              <h3>Служба підтримки</h3>
              <p><a href="tel:+380983651622"><Phone size={16} /> +38 098 365 16 22</a></p>
              <p><a href="https://t.me/davyd.petryliak" target="_blank" rel="noreferrer"><Send size={16} /> Telegram</a></p>
            </div>
          )}

          {activeTab === "Супер-Адмін" && userEmail === SUPER_ADMIN_EMAIL && (
            <div className="card">
              <input value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} placeholder="Пошук email..." style={{ padding: "10px", borderRadius: "10px", border: "1px solid #CBD5E1", marginBottom: "16px", width: "100%", maxWidth: "360px" }} />
              {crmUsersList.filter((u) => u.email.toLowerCase().includes(adminSearch.toLowerCase())).map((u) => (
                <div key={u.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F1F5F9", gap: "8px", flexWrap: "wrap" }}>
                  <b>{u.email}</b>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <select value={u.plan} onChange={(e) => handleChangeUserPlan(u.id, e.target.value)}>
                      <option value="Пробний період">Пробний</option>
                      <option value="Малий бізнес">Малий бізнес</option>
                      <option value="Pro">Pro</option>
                      <option value="Business">Business</option>
                      <option value="Заблоковано">Заблоковано</option>
                    </select>
                    <button onClick={() => handleExtendSubscription(u.id)} className="btn-secondary" style={{ padding: "4px 10px" }}>+30д</button>
                    <button onClick={() => handleDeleteCrmUser(u.id)} className="btn-danger" style={{ padding: "4px 10px" }}>Видалити</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {isSaleModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Провести продаж</h3>
              <button onClick={() => { setIsSaleModalOpen(false); setCartItems([]); }} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveSale} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <button type="button" onClick={() => setSaleForm({ ...saleForm, payment_type: "full" })} className={saleForm.payment_type === "full" ? "btn-primary" : "btn-secondary"} style={{ justifyContent: "center" }}><CreditCard size={16} /> Повна оплата</button>
                <button type="button" onClick={() => setSaleForm({ ...saleForm, payment_type: "cod" })} className={saleForm.payment_type === "cod" ? "btn-primary" : "btn-secondary"} style={{ justifyContent: "center" }}><Package size={16} /> Накладений платіж</button>
              </div>

              {cartItems.length > 0 && (
                <div style={{ background: "#F0FDFA", padding: "12px", borderRadius: "12px", border: "1px solid #99F6E4" }}>
                  {cartItems.map((ci) => (
                    <div key={ci.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "4px" }}>
                      <span>{ci.product_name} ({ci.selected_size || "—"}) × {ci.quantity}</span>
                      <b><FormatMoney amount={ci.price} /></b>
                    </div>
                  ))}
                </div>
              )}

              <CustomSelect value={saleForm.product_id} onChange={handleSelectProductForSale} options={products.map((p) => ({ value: p.id, label: `${p.name} (Залишок: ${p.quantity})`, image: p.image_url }))} placeholder="Оберіть товар" searchable triggerStyle={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />

              {selectedProduct && (selectedProduct.type === "clothing" || selectedProduct.type === "shoes") && (
                <CustomSelect value={saleForm.selected_size} onChange={(v: string) => handleSaleQuantityOrSizeChange(saleForm.quantity, v)} options={Object.entries(selectedProduct.sizes || {}).filter(([_, c]) => c > 0).map(([sz, c]) => ({ value: sz, label: `${sz} (${c} шт.)` }))} placeholder="Розмір" triggerStyle={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <input type="number" min="1" value={saleForm.quantity} onChange={(e) => handleSaleQuantityOrSizeChange(e.target.value)} placeholder="Кількість" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
                <input type="number" value={saleForm.total_price} onChange={(e) => setSaleForm({ ...saleForm, total_price: e.target.value })} placeholder="Сума (₴)" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              </div>

              {selectedProduct && (
                <button type="button" onClick={handleAddToCart} className="btn-secondary" style={{ justifyContent: "center" }}><ShoppingCart size={16} /> Додати товар у список</button>
              )}

              <input type="text" placeholder="ПІБ клієнта" value={saleForm.customer_name} onChange={(e) => setSaleForm({ ...saleForm, customer_name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <select value={saleForm.dropper_id} onChange={(e) => setSaleForm({ ...saleForm, dropper_id: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }}>
                  <option value="">Без дропера (власний продаж)</option>
                  {droppers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <input type="number" placeholder="Виплата дропу (₴)" value={saleForm.dropper_payout} onChange={(e) => setSaleForm({ ...saleForm, dropper_payout: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              </div>

              {saleForm.payment_type === "cod" && (
                <input type="number" min="0" placeholder="Передоплата (₴)" value={saleForm.prepayment} onChange={(e) => setSaleForm({ ...saleForm, prepayment: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              )}

              <input type="text" placeholder="Номер ТТН (необов'язково)" value={saleForm.ttn} onChange={(e) => setSaleForm({ ...saleForm, ttn: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <textarea placeholder="Коментар до замовлення (необов'язково)" value={saleForm.comment} onChange={(e) => setSaleForm({ ...saleForm, comment: e.target.value })} rows={2} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1", resize: "vertical" }} />

              <button type="submit" className="btn-primary" style={{ justifyContent: "center", padding: "14px" }}><Check size={18} /> Завершити продаж <ArrowRight size={18} /></button>
            </form>
          </div>
        </div>
      )}

      {exchangeModalSale && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Обмін замовлення</h3>
              <button onClick={() => setExchangeModalSale(null)} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <p style={{ fontSize: "13px", color: "#64748B", marginTop: 0 }}>Попередній товар повернеться на склад, а новий обмін з'явиться у «Очікує відправки», щоб не забути відправити.</p>
            <form onSubmit={handleConfirmExchange} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <CustomSelect value={exchangeForm.product_id} onChange={(v: string) => setExchangeForm({ ...exchangeForm, product_id: v })} options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.quantity} шт.)` }))} searchable triggerStyle={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              {exchangeProduct && (exchangeProduct.type === "clothing" || exchangeProduct.type === "shoes") && (
                <CustomSelect value={exchangeForm.selected_size} onChange={(v: string) => setExchangeForm({ ...exchangeForm, selected_size: v })} options={Object.entries(exchangeProduct.sizes || {}).filter(([_, c]) => c > 0).map(([sz, c]) => ({ value: sz, label: `${sz} (${c} шт.)` }))} placeholder="Новий розмір для обміну" triggerStyle={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              )}
              <input type="number" min="1" value={exchangeForm.quantity} onChange={(e) => setExchangeForm({ ...exchangeForm, quantity: e.target.value })} placeholder="Кількість" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input value={exchangeForm.comment} onChange={(e) => setExchangeForm({ ...exchangeForm, comment: e.target.value })} placeholder="Коментар до обміну" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}><RotateCcw size={16} /> Підтвердити обмін (у чергу відправки)</button>
            </form>
          </div>
        </div>
      )}

      {npModalGroup && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Створити ТТН у Новій Пошті</h3>
              <button onClick={() => setNpModalGroup(null)} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateNpTtn} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required placeholder="ПІБ отримувача" value={npForm.recipientName} onChange={(e) => setNpForm({ ...npForm, recipientName: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="Телефон (380...)" value={npForm.recipientPhone} onChange={(e) => setNpForm({ ...npForm, recipientPhone: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="City Ref / Місто одержувача (НП)" value={npForm.cityRecipient} onChange={(e) => setNpForm({ ...npForm, cityRecipient: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="Відділення / Поштомат Ref (НП)" value={npForm.recipientAddress} onChange={(e) => setNpForm({ ...npForm, recipientAddress: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <input type="number" step="0.1" value={npForm.weight} onChange={(e) => setNpForm({ ...npForm, weight: e.target.value })} placeholder="Вага (кг)" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
                <input type="number" min="1" value={npForm.seatsAmount} onChange={(e) => setNpForm({ ...npForm, seatsAmount: e.target.value })} placeholder="Кількість місць" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              </div>
              <button type="submit" disabled={isCreatingTtn} className="btn-primary" style={{ justifyContent: "center" }}>
                {isCreatingTtn ? "Створення..." : "Створити ТТН та записати в CRM"}
              </button>
            </form>
          </div>
        </div>
      )}

      {editingSale && editSaleForm && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Редагувати продаж</h3>
              <button onClick={() => { setEditingSale(null); setEditSaleForm(null); }} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveEditedSale} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <CustomSelect value={editSaleForm.product_id} onChange={(v: string) => setEditSaleForm({ ...editSaleForm, product_id: v })} options={products.map((p) => ({ value: p.id, label: `${p.name} (${p.quantity})` }))} searchable triggerStyle={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input type="number" min="1" value={editSaleForm.quantity} onChange={(e) => setEditSaleForm({ ...editSaleForm, quantity: Number(e.target.value) })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input type="number" value={editSaleForm.total_price} onChange={(e) => setEditSaleForm({ ...editSaleForm, total_price: Number(e.target.value) })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input type="text" value={editSaleForm.ttn} onChange={(e) => setEditSaleForm({ ...editSaleForm, ttn: e.target.value })} placeholder="ТТН" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <textarea value={editSaleForm.comment} onChange={(e) => setEditSaleForm({ ...editSaleForm, comment: e.target.value })} placeholder="Коментар" rows={2} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}><Save size={18} /> Зберегти зміни</button>
            </form>
          </div>
        </div>
      )}

      {isDropperModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Новий дропер</h3>
              <button onClick={() => setIsDropperModalOpen(false)} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveDropper} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required placeholder="Ім'я / магазин дропа" value={dropperForm.name} onChange={(e) => setDropperForm({ ...dropperForm, name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input placeholder="Telegram / телефон" value={dropperForm.contact} onChange={(e) => setDropperForm({ ...dropperForm, contact: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input placeholder="Картка / IBAN для виплат" value={dropperForm.payout_details} onChange={(e) => setDropperForm({ ...dropperForm, payout_details: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <textarea placeholder="Нотатки" value={dropperForm.notes} onChange={(e) => setDropperForm({ ...dropperForm, notes: e.target.value })} rows={2} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}>Зберегти дропа</button>
            </form>
          </div>
        </div>
      )}

      {payoutModalDropper && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Виплата: {payoutModalDropper.dropper.name}</h3>
              <button onClick={() => setPayoutModalDropper(null)} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <p style={{ fontSize: "13px", color: "#64748B" }}>Залишок до виплати: <b><FormatMoney amount={payoutModalDropper.remaining} /></b></p>
            <form onSubmit={handleRecordDropperPayout} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required type="number" min="1" value={payoutForm.amount} onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })} placeholder="Сума виплати (₴)" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input value={payoutForm.comment} onChange={(e) => setPayoutForm({ ...payoutForm, comment: e.target.value })} placeholder="Коментар" style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}>Зафіксувати виплату</button>
            </form>
          </div>
        </div>
      )}

      {isProductModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>{editingProductId ? "Редагувати товар" : "Новий товар"}</h3>
              <button onClick={() => setIsProductModalOpen(false)} style={{ border: "none", background: "#F1F5F9", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveProduct} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <select value={productForm.type} onChange={(e) => setProductForm({ ...productForm, type: e.target.value as any })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }}>
                <option value="clothing">Одяг (XS-XXL)</option>
                <option value="shoes">Взуття (32-48)</option>
                <option value="simple">Без розміру</option>
              </select>
              <div onClick={() => fileInputRef.current?.click()} style={{ border: "2px dashed #CBD5E1", borderRadius: "12px", padding: "16px", textAlign: "center", cursor: "pointer" }}>
                {imagePreview ? <img src={imagePreview} style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "8px" }} alt="" /> : "Обрати фото"}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
              </div>
              <input required placeholder="Назва" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required type="number" placeholder="Ціна (₴)" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input type="number" placeholder="Собівартість (₴)" value={productForm.costPrice} onChange={(e) => setProductForm({ ...productForm, costPrice: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              {productForm.type === "simple" && <input required type="number" placeholder="Кількість" value={productForm.simpleQuantity} onChange={(e) => setProductForm({ ...productForm, simpleQuantity: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />}
              {productForm.type === "clothing" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "6px" }}>
                  {["XS", "S", "M", "L", "XL", "XXL"].map((sz) => (
                    <input key={sz} type="number" min="0" placeholder={sz} value={productForm.sizes[sz] || ""} onChange={(e) => setProductForm({ ...productForm, sizes: { ...productForm.sizes, [sz]: e.target.value } })} style={{ padding: "8px", borderRadius: "8px", border: "1px solid #CBD5E1", textAlign: "center" }} />
                  ))}
                </div>
              )}
              {productForm.type === "shoes" && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "6px" }}>
                  {Array.from({ length: 17 }, (_, i) => String(32 + i)).map((sz) => (
                    <input key={sz} type="number" min="0" placeholder={sz} value={productForm.shoeSizes[sz] || ""} onChange={(e) => setProductForm({ ...productForm, shoeSizes: { ...productForm.shoeSizes, [sz]: e.target.value } })} style={{ padding: "8px", borderRadius: "8px", border: "1px solid #CBD5E1", textAlign: "center" }} />
                  ))}
                </div>
              )}
              <button type="submit" className="btn-primary" style={{ justifyContent: "center" }}>Зберегти товар</button>
            </form>
          </div>
        </div>
      )}

      {isExpenseModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <form onSubmit={handleSaveExpense} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required type="date" value={expenseForm.created_at} onChange={(e) => setExpenseForm({ ...expenseForm, created_at: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="Опис витрати" value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required type="number" placeholder="Сума (₴)" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <div style={{ display: "flex", gap: "8px" }}><button type="submit" className="btn-primary">Зберегти</button><button type="button" onClick={() => setIsExpenseModalOpen(false)} className="btn-secondary">Закрити</button></div>
            </form>
          </div>
        </div>
      )}

      {isEmployeeModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <form onSubmit={handleSaveEmployee} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required placeholder="ПІБ" value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="Посада" value={employeeForm.role} onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required type="email" placeholder="Email" value={employeeForm.email} onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input required placeholder="Пароль" value={employeeForm.password} onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <div style={{ display: "flex", gap: "8px" }}><button type="submit" className="btn-primary">Створити</button><button type="button" onClick={() => setIsEmployeeModalOpen(false)} className="btn-secondary">Закрити</button></div>
            </form>
          </div>
        </div>
      )}

      {isClientModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <form onSubmit={handleSaveClient} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required placeholder="Ім'я" value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input placeholder="Телефон" value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <div style={{ display: "flex", gap: "8px" }}><button type="submit" className="btn-primary">Зберегти</button><button type="button" onClick={() => setIsClientModalOpen(false)} className="btn-secondary">Закрити</button></div>
            </form>
          </div>
        </div>
      )}

      {isSupplierModalOpen && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <form onSubmit={handleSaveSupplier} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input required placeholder="Назва" value={supplierForm.name} onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <input placeholder="Контакт" value={supplierForm.contact} onChange={(e) => setSupplierForm({ ...supplierForm, contact: e.target.value })} style={{ padding: "12px", borderRadius: "12px", border: "1px solid #CBD5E1" }} />
              <div style={{ display: "flex", gap: "8px" }}><button type="submit" className="btn-primary">Зберегти</button><button type="button" onClick={() => setIsSupplierModalOpen(false)} className="btn-secondary">Закрити</button></div>
            </form>
          </div>
        </div>
      )}

      {selectedClientForDetails && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <h3 style={{ margin: 0 }}>Історія: {selectedClientForDetails.name}</h3>
              <button onClick={() => setSelectedClientForDetails(null)} style={{ border: "none", background: "none", cursor: "pointer" }}><X /></button>
            </div>
            {sales.filter((s) => s.customer_name === selectedClientForDetails.name).map((s) => (
              <div key={s.id} style={{ padding: "8px 0", borderBottom: "1px solid #F1F5F9" }}>{new Date(s.created_at).toLocaleDateString("uk-UA")} — {s.product_name} — <FormatMoney amount={s.total_price} /> ({s.status})</div>
            ))}
          </div>
        </div>
      )}

      {selectedEmployeeForDetails && (
        <div className="modal-overlay-fixed">
          <div className="modal-box-fixed">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
              <h3 style={{ margin: 0 }}>Звіт: {selectedEmployeeForDetails.name}</h3>
              <button onClick={() => setSelectedEmployeeForDetails(null)} style={{ border: "none", background: "none", cursor: "pointer" }}><X /></button>
            </div>
            {sales.filter((s) => s.employee_name === selectedEmployeeForDetails.email || s.employee_name === selectedEmployeeForDetails.name).map((s) => (
              <div key={s.id} style={{ padding: "8px 0", borderBottom: "1px solid #F1F5F9" }}>{new Date(s.created_at).toLocaleDateString("uk-UA")} — {s.product_name} — <FormatMoney amount={s.total_price} /> ({s.status})</div>
            ))}
          </div>
        </div>
      )}

      {zoomedImage && (
        <div className="modal-overlay-fixed" onClick={() => setZoomedImage(null)}>
          <img src={zoomedImage} style={{ maxWidth: "90%", maxHeight: "85vh", borderRadius: "16px" }} alt="" />
        </div>
      )}
    </div>
  );
}