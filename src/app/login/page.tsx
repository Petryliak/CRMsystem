"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Check, ArrowRight, BarChart2, Package, Users, ArrowLeft, KeyRound, Zap, Shield, Headset, X, Phone, Send, Headphones } from "lucide-react";

export default function LoginPage() {
  const [step, setStep] = useState<"pricing" | "auth" | "reset" | "update_password">("pricing");
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("Пробний період");

  const router = useRouter();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refFromUrl = urlParams.get("ref");
    const savedRef = refFromUrl || localStorage.getItem("referral_code");

    localStorage.clear();
    if (savedRef) {
      localStorage.setItem("referral_code", savedRef);
    }

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "PASSWORD_RECOVERY") {
        setStep("update_password");
      }
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const checkEmail = email.toLowerCase().trim();

      if (isLogin) {
        const { data: empData } = await supabase
          .from("employees")
          .select("*")
          .eq("email", checkEmail)
          .eq("password", password)
          .single();

        if (empData) {
          await supabase.auth.signOut();
          localStorage.setItem("employee_session", JSON.stringify(empData));
          router.push("/");
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({ email: checkEmail, password });
        if (error) {
          alert("Помилка: Невірний логін або пароль.");
          setLoading(false);
          return;
        }
        localStorage.removeItem("employee_session");
        router.push("/");
      } else {
        const { data: existingUsers } = await supabase.from("crm_users").select("id").eq("email", checkEmail);
        if (existingUsers && existingUsers.length > 0) {
          alert("Акаунт з такою поштою вже існує! Будь ласка, натисніть 'Увійти'.");
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({ email: checkEmail, password });
        if (error) {
          alert("Помилка реєстрації. Можливо, пароль надто простий (мінімум 6 символів).");
          setLoading(false);
          return;
        }

        if (data.user) {
          const savedRef = localStorage.getItem("referral_code");
          await supabase.from("crm_users").upsert([
            {
              id: data.user.id,
              email: checkEmail,
              plan: selectedPlan,
              referral: savedRef || null,
            },
          ]);
        }

        alert("Реєстрація успішна! Тепер ви можете увійти в кабінет.");
        setIsLogin(true);
      }
    } catch {
      alert("Помилка: Перевірте правильність даних.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      alert("Введіть email!");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/login",
    });
    setLoading(false);
    if (error) {
      alert("Функція відновлення пароля запрацює автоматично після підключення власного домену в Supabase.");
    } else {
      alert("Посилання для відновлення пароля надіслано на вашу пошту!");
      setStep("auth");
      setIsLogin(true);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      alert("Пароль має містити мінімум 6 символів!");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);
    if (error) {
      alert("Помилка: " + error.message);
    } else {
      alert("Пароль успішно змінено! Тепер ви можете увійти з новим паролем.");
      setStep("auth");
      setIsLogin(true);
      setPassword("");
    }
  };

  const selectPlanAndProceed = (planName: string) => {
    setSelectedPlan(planName);
    setStep("auth");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const authFormsJsx = (
    <div className="auth-container-wrapper">
      {step === "auth" && (
        <div className="auth-container">
          <button onClick={() => setStep("pricing")} className="auth-back">
            <ArrowLeft size={16} /> До вибору тарифу
          </button>
          <h2 className="auth-title">{isLogin ? "З поверненням!" : "Створити акаунт"}</h2>
          <p className="auth-subtitle">
            {isLogin ? "Увійдіть, щоб керувати своїм бізнесом." : `Тариф: ${selectedPlan}. Зареєструйтесь для доступу.`}
          </p>

          <form onSubmit={handleAuth}>
            <div className="input-group">
              <label className="input-label">Email адреса</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="name@company.com" />
            </div>
            <div className="input-group" style={{ marginBottom: "8px" }}>
              <label className="input-label">Пароль</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field" placeholder="••••••••" />
            </div>

            {isLogin && (
              <div className="forgot-password">
                <button type="button" onClick={() => setStep("reset")}>
                  Забули пароль?
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="auth-btn">
              {loading ? "Зачекайте..." : isLogin ? "Увійти в кабінет" : "Зареєструватись"} <ArrowRight size={18} />
            </button>
          </form>
          <div className="auth-switch">
            {isLogin ? "Ще немає акаунту?" : "Вже маєте акаунт?"}
            <button type="button" onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Створити зараз" : "Увійти"}
            </button>
          </div>
        </div>
      )}

      {step === "reset" && (
        <div className="auth-container">
          <button onClick={() => setStep("auth")} className="auth-back">
            <ArrowLeft size={16} /> Назад до входу
          </button>
          <h2 className="auth-title">Відновлення пароля</h2>
          <p className="auth-subtitle">Введіть свою пошту, і ми надішлемо вам посилання для створення нового пароля.</p>
          <form onSubmit={handleResetPassword}>
            <div className="input-group">
              <label className="input-label">Email адреса</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="name@company.com" />
            </div>
            <button type="submit" disabled={loading} className="auth-btn" style={{ marginTop: "16px" }}>
              {loading ? "Зачекайте..." : "Надіслати посилання"}
            </button>
          </form>
        </div>
      )}

      {step === "update_password" && (
        <div className="auth-container">
          <div style={{ width: "48px", height: "48px", backgroundColor: "#D1FAE5", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", color: "#10B981", margin: "0 auto 20px auto" }}>
            <KeyRound size={24} />
          </div>
          <h2 className="auth-title" style={{ textAlign: "center" }}>Новий пароль</h2>
          <p className="auth-subtitle" style={{ textAlign: "center" }}>Придумайте новий надійний пароль для вашого акаунту.</p>
          <form onSubmit={handleUpdatePassword}>
            <div className="input-group">
              <label className="input-label">Новий пароль</label>
              <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" placeholder="Мінімум 6 символів" minLength={6} />
            </div>
            <button type="submit" disabled={loading} className="auth-btn" style={{ marginTop: "16px" }}>
              {loading ? "Зачекайте..." : "Зберегти пароль"} <Check size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );

  return (
    <div className="login-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow-x: hidden; }
        .login-wrapper { display: flex; min-height: 100vh; font-family: 'Inter', system-ui, sans-serif; background-color: #F8FAFC; color: #0F172A; overflow-x: hidden; position: relative; }
        .support-widget { position: fixed; bottom: 24px; right: 24px; z-index: 9999; }
        .support-menu { position: absolute; bottom: 85px; right: 0; background: #FFFFFF; padding: 12px; border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.15); display: flex; flex-direction: column; gap: 8px; min-width: 240px; border: 1px solid #E2E8F0; opacity: 0; pointer-events: none; transform: translateY(10px); transition: all 0.2s; }
        .support-menu.open { opacity: 1; pointer-events: auto; transform: translateY(0); }
        .support-link { text-decoration: none; display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 12px; font-weight: 700; font-size: 14px; transition: all 0.2s; }
        .support-link.phone { background: #F8FAFC; color: #0F172A; }
        .support-link.tg { background: #F0FDF4; color: #047857; }
        .support-btn { width: 68px; height: 68px; border-radius: 50%; background: radial-gradient(circle at 30% 30%, #34D399 0%, #059669 50%, #064E3B 100%); color: #FFF; border: none; display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .s-icon { width: 32px; height: 32px; }
        .desktop-pricing-view { display: flex; width: 100%; height: 100vh; overflow: hidden; }
        .left-panel { flex: 0 0 42%; position: relative; z-index: 20; display: flex; flex-direction: column; height: 100%; }
        .left-bg-wrapper { position: absolute; inset: 0; background-color: #011810; background-image: linear-gradient(rgba(52, 211, 153, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(52, 211, 153, 0.05) 1px, transparent 1px); background-size: 32px 32px; overflow: hidden; z-index: 1; }
        .bg-glow { position: absolute; top: -30%; left: -30%; width: 160%; height: 160%; background: radial-gradient(circle at 40% 40%, rgba(16,185,129,0.12) 0%, transparent 65%); pointer-events: none; }
        .left-content { position: relative; z-index: 30; padding: 40px 30px; color: #FFFFFF; flex: 1; display: flex; flex-direction: column; }
        .brand-header { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
        .brand-icon { width: 36px; height: 36px; background: rgba(255,255,255,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
        .hero-title { font-size: 42px; font-weight: 900; line-height: 1.1; margin-bottom: 16px; color: #FFFFFF; max-width: 380px; }
        .hero-title span { color: #10B981; }
        .hero-subtitle { font-size: 14px; color: rgba(209,250,229,0.7); line-height: 1.6; margin-bottom: 32px; max-width: 260px; }
        .features-list { max-width: 260px; background: rgba(1, 24, 16, 0.6); padding: 20px; border-radius: 16px; }
        .feature-item { display: flex; gap: 12px; margin-bottom: 12px; }
        .feature-icon-wrapper { background: rgba(16,185,129,0.2); padding: 8px; border-radius: 10px; height: max-content; }
        .feature-title { font-weight: 700; font-size: 13px; margin-bottom: 4px; color: #FFFFFF; }
        .feature-desc { font-size: 11px; color: rgba(209,250,229,0.75); padding-left: 14px; }
        .footer-text { margin-top: auto; font-size: 10px; color: rgba(209,250,229,0.5); font-weight: 600; letter-spacing: 1px; }
        .hero-image { position: absolute; top: 25%; right: -26%; width: 112%; max-width: 800px; z-index: 40; object-fit: contain; pointer-events: none; }
        .right-panel { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 20px 40px; background: #FFFFFF; overflow-y: auto; }
        .right-content { width: 100%; max-width: 900px; margin: 0 auto; }
        .badge { background: #D1FAE5; color: #065F46; font-size: 10px; font-weight: 800; padding: 4px 10px; border-radius: 20px; display: inline-block; margin-bottom: 10px; }
        .pricing-title { font-size: 32px; font-weight: 800; margin-bottom: 8px; color: #0F172A; }
        .pricing-title span { color: #059669; }
        .pricing-subtitle { color: #64748B; font-size: 13px; max-width: 500px; margin-bottom: 24px; }
        .pricing-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
        .pricing-card { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; }
        .card-badge { font-size: 10px; font-weight: 800; padding: 4px 8px; border-radius: 6px; margin-bottom: 12px; width: max-content; }
        .card-title { font-size: 18px; font-weight: 800; margin-bottom: 4px; }
        .card-desc { font-size: 12px; color: #64748B; margin-bottom: 16px; }
        .card-price-box { margin-bottom: 20px; }
        .card-price { font-size: 36px; font-weight: 800; }
        .card-period { font-size: 13px; color: #64748B; }
        .card-features { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
        .card-feature-item { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: #475569; }
        .btn-outline { border: 2px solid #059669; color: #059669; background: transparent; padding: 12px; border-radius: 12px; font-weight: 800; cursor: pointer; }
        .btn-light { border: 1px solid #E2E8F0; color: #334155; background: #F8FAFC; padding: 12px; border-radius: 12px; font-weight: 800; cursor: pointer; }
        .pro-card { background: #064E3B; color: #FFFFFF; border: none; position: relative; }
        .pro-card .card-desc, .pro-card .card-period, .pro-card .card-feature-item { color: rgba(255,255,255,0.9); }
        .popular-tag { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: #10B981; color: #FFF; font-size: 10px; font-weight: 800; padding: 4px 12px; border-radius: 20px; }
        .btn-solid { background: #10B981; color: #FFFFFF; border: none; padding: 12px; border-radius: 12px; font-weight: 800; cursor: pointer; }
        .auth-container-wrapper { width: 100%; display: flex; justify-content: center; align-items: center; }
        .auth-container { max-width: 380px; width: 100%; }
        .auth-back { display: flex; align-items: center; gap: 6px; color: #64748B; font-size: 13px; font-weight: 700; cursor: pointer; border: none; background: transparent; margin-bottom: 24px; }
        .auth-title { font-size: 28px; font-weight: 800; margin-bottom: 8px; color: #0F172A; }
        .auth-subtitle { color: #64748B; font-size: 14px; margin-bottom: 24px; }
        .input-group { margin-bottom: 16px; }
        .input-label { display: block; font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 6px; }
        .input-field { width: 100%; padding: 14px; border-radius: 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-size: 14px; color: #0F172A; }
        .auth-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; background: #064E3B; color: #FFFFFF; border: none; padding: 14px; border-radius: 12px; font-weight: 800; font-size: 15px; cursor: pointer; margin-top: 16px; }
        .auth-switch { text-align: center; margin-top: 24px; font-size: 14px; color: #64748B; }
        .auth-switch button { color: #10B981; font-weight: 800; border: none; background: transparent; cursor: pointer; margin-left: 4px; }
        .forgot-password { text-align: right; margin-top: 8px; }
        .forgot-password button { background: transparent; border: none; color: #10B981; font-size: 12px; font-weight: 600; cursor: pointer; }
        .mobile-pricing-view { display: none; }
        @media (max-width: 768px) {
          .desktop-pricing-view { display: none; }
          .mobile-pricing-view { display: block; width: 100%; min-height: 100vh; background-color: #011C13; padding-bottom: 40px; }
          .m-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; }
          .m-logo-box { display: flex; align-items: center; gap: 12px; }
          .m-logo-icon { width: 36px; height: 36px; background: #047857; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
          .m-pricing { padding: 24px 0; }
          .m-pricing-header { padding: 0 24px; margin-bottom: 20px; }
          .m-pricing h2 { font-size: 28px; font-weight: 800; color: #FFFFFF; margin-bottom: 8px; }
          .m-pricing p { font-size: 14px; color: rgba(255,255,255,0.7); }
          .m-cards-scroll { display: flex; overflow-x: auto; gap: 16px; padding: 12px 24px 24px; }
          .m-card { min-width: 280px; background: rgba(255,255,255,0.03); border-radius: 24px; padding: 24px; display: flex; flex-direction: column; border: 1px solid rgba(255,255,255,0.1); }
          .m-card-title { font-size: 22px; font-weight: 800; color: #FFFFFF; margin-bottom: 8px; }
          .m-card-subtitle { font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 16px; }
          .m-card-price { font-size: 36px; font-weight: 900; color: #FFFFFF; margin-bottom: 20px; }
          .m-card-price span { font-size: 14px; color: rgba(255,255,255,0.5); }
          .m-features { flex: 1; display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; }
          .m-feature-item { display: flex; gap: 8px; font-size: 13px; color: #FFFFFF; }
          .m-btn { width: 100%; padding: 14px; border-radius: 12px; font-weight: 800; cursor: pointer; background: #10B981; color: #FFF; border: none; }
          .m-footer-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 24px; }
          .m-f-title { font-size: 12px; font-weight: 700; color: #FFFFFF; }
          .m-f-desc { font-size: 10px; color: rgba(255,255,255,0.5); }
          .auth-container { background: #FFFFFF; padding: 28px 20px; border-radius: 24px; }
        }
      `}</style>

      <div className="desktop-pricing-view">
        <div className="left-panel">
          <div className="left-bg-wrapper"><div className="bg-glow" /></div>
          <div className="left-content">
            <div className="brand-header">
              <div className="brand-icon"><BarChart2 color="#FFF" size={20} /></div>
              <div>
                <h1 style={{ fontWeight: 800, fontSize: "16px" }}>Price Drop</h1>
                <p style={{ fontSize: "11px", color: "rgba(209,250,229,0.8)", fontWeight: 500 }}>Business CRM</p>
              </div>
            </div>
            <h2 className="hero-title">Контролюй свій бізнес <br /><span>у кілька кліків</span></h2>
            <p className="hero-subtitle">Сучасна CRM система для автоматизації продажів, обліку товарів та ефективного аналізу твого бізнесу.</p>
            <div className="features-list">
              <div className="feature-item">
                <div className="feature-icon-wrapper"><BarChart2 size={16} color="#6EE7B7" /></div>
                <div><h3 className="feature-title">Аналітика та звіти</h3><ul className="feature-desc"><li>Детальна аналітика</li><li>Графіки</li></ul></div>
              </div>
              <div className="feature-item">
                <div className="feature-icon-wrapper"><Package size={16} color="#6EE7B7" /></div>
                <div><h3 className="feature-title">Облік товарів</h3><ul className="feature-desc"><li>Авто-списання</li><li>Залишки</li></ul></div>
              </div>
              <div className="feature-item">
                <div className="feature-icon-wrapper"><Users size={16} color="#6EE7B7" /></div>
                <div><h3 className="feature-title">Клієнти та дропери</h3><ul className="feature-desc"><li>Замовлення</li><li>Виплати дропам</li></ul></div>
              </div>
            </div>
            <div className="footer-text">БІЛЬШЕ КОНТРОЛЮ &nbsp;|&nbsp; БІЛЬШЕ ПРИБУТКУ</div>
          </div>
          <img src="/hero-3d.png" alt="Price Drop Dashboard" className="hero-image" />
        </div>

        <div className="right-panel">
          <div className="right-content">
            {step === "pricing" ? (
              <>
                <div className="pricing-header">
                  <div className="badge">Тарифні плани</div>
                  <h2 className="pricing-title">Пройди <span>30 днів</span> безкоштовно</h2>
                  <p className="pricing-subtitle">Оціни всі можливості системи. Після пробного періоду обери зручний тариф або залишайся на безкоштовному плані.</p>
                </div>

                <div className="pricing-grid">
                  <div className="pricing-card">
                    <div className="card-badge" style={{ background: "#ECFDF5", color: "#047857" }}>Пробний період</div>
                    <h3 className="card-title">30 днів безкоштовно</h3>
                    <p className="card-desc">Для всіх користувачів</p>
                    <div className="card-features">
                      {["Повний доступ до всіх функцій", "Аналітика та звіти", "Облік товарів", "Клієнти та замовлення", "Підтримка 24/7"].map((f, i) => (
                        <div key={i} className="card-feature-item"><Check size={16} color="#10B981" /><span>{f}</span></div>
                      ))}
                    </div>
                    <button onClick={() => selectPlanAndProceed("Пробний період")} className="btn-outline">Почати зараз</button>
                  </div>
                  <div className="pricing-card">
                    <div className="card-badge" style={{ background: "#F1F5F9", color: "#475569" }}>Безкоштовно</div>
                    <h3 className="card-title">Малий бізнес</h3>
                    <p className="card-desc">До 20 продажів на місяць</p>
                    <div className="card-price-box"><span className="card-price">$0</span><span className="card-period"> /міс</span></div>
                    <div className="card-features">
                      {["Усі базові функції", "До 20 продажів на місяць", "Підтримка 24/7"].map((f, i) => (
                        <div key={i} className="card-feature-item"><Check size={16} color="#10B981" /><span>{f}</span></div>
                      ))}
                    </div>
                    <button onClick={() => selectPlanAndProceed("Малий бізнес")} className="btn-light">Обрати</button>
                  </div>
                  <div className="pricing-card pro-card">
                    <div className="popular-tag">Популярний</div>
                    <div className="card-badge" style={{ background: "rgba(255,255,255,0.15)", color: "#FFF" }}>Pro</div>
                    <h3 className="card-title">Pro</h3>
                    <p className="card-desc">До 200 продажів</p>
                    <div className="card-price-box"><span className="card-price">$5</span><span className="card-period"> /міс</span></div>
                    <div className="card-features">
                      {["Усі функції", "До 200 продажів", "1 співробітник", "Поглиблена аналітика", "Пріоритетна підтримка"].map((f, i) => (
                        <div key={i} className="card-feature-item"><Check size={16} color="#34D399" /><span>{f}</span></div>
                      ))}
                    </div>
                    <button onClick={() => selectPlanAndProceed("Pro")} className="btn-solid">Обрати</button>
                  </div>
                  <div className="pricing-card">
                    <div className="card-badge" style={{ background: "#F1F5F9", color: "#475569" }}>Business</div>
                    <h3 className="card-title">Business</h3>
                    <p className="card-desc">Від 200 продажів і більше</p>
                    <div className="card-price-box"><span className="card-price">$8</span><span className="card-period"> /міс</span></div>
                    <div className="card-features">
                      {["Усі функції", "Від 200 продажів і більше", "5–10 співробітників", "Розширена аналітика", "Персональний менеджер"].map((f, i) => (
                        <div key={i} className="card-feature-item"><Check size={16} color="#10B981" /><span>{f}</span></div>
                      ))}
                    </div>
                    <button onClick={() => selectPlanAndProceed("Business")} className="btn-light">Обрати</button>
                  </div>
                </div>
              </>
            ) : (
              authFormsJsx
            )}
          </div>
        </div>
      </div>

      <div className="mobile-pricing-view">
        <header className="m-header">
          <div className="m-logo-box">
            <div className="m-logo-icon"><BarChart2 color="#FFF" size={20} /></div>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: "15px", color: "#FFF" }}>Price Drop</h1>
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)" }}>Business CRM</p>
            </div>
          </div>
        </header>

        <section className="m-pricing">
          {step === "pricing" ? (
            <>
              <div className="m-pricing-header">
                <h2>Почни вже сьогодні</h2>
                <p>Обери тариф і увійди в систему.</p>
              </div>
              <div className="m-cards-scroll">
                {[
                  { title: "30 днів безкоштовно", plan: "Пробний період", desc: "Для всіх", price: "Free" },
                  { title: "Малий бізнес", plan: "Малий бізнес", desc: "До 20 продажів", price: "$0" },
                  { title: "Pro", plan: "Pro", desc: "До 200 продажів", price: "$5" },
                  { title: "Business", plan: "Business", desc: "Від 200 продажів", price: "$8" },
                ].map((c) => (
                  <div key={c.plan} className="m-card">
                    <div className="m-card-title">{c.title}</div>
                    <div className="m-card-subtitle">{c.desc}</div>
                    <div className="m-card-price">{c.price}</div>
                    <button onClick={() => selectPlanAndProceed(c.plan)} className="m-btn">Обрати</button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            authFormsJsx
          )}
        </section>

        <section className="m-footer-features">
          <div><Zap size={20} color="#34D399" /><div className="m-f-title">Швидкий старт</div><div className="m-f-desc">5 хв</div></div>
          <div><Shield size={20} color="#34D399" /><div className="m-f-title">Захист</div><div className="m-f-desc">Supabase RLS</div></div>
          <div><Headphones size={20} color="#34D399" /><div className="m-f-title">24/7</div><div className="m-f-desc">Підтримка</div></div>
        </section>
      </div>

      <div className="support-widget">
        <div className={`support-menu ${isSupportOpen ? "open" : ""}`}>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "#0F172A", padding: "4px 8px" }}>Служба підтримки</div>
          <a href="tel:+380983651622" className="support-link phone"><Phone size={18} /> +38 098 365 16 22</a>
          <a href="https://t.me/davyd.petryliak" target="_blank" rel="noreferrer" className="support-link tg"><Send size={18} /> Telegram</a>
        </div>
        <button className="support-btn" onClick={() => setIsSupportOpen(!isSupportOpen)}>
          {isSupportOpen ? <X className="s-icon" /> : <Headset className="s-icon" />}
        </button>
      </div>
    </div>
  );
}