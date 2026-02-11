
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  UserPlus, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  LogOut, 
  Moon, 
  Sun,
  Menu,
  X,
  Calendar,
  Clock,
  Download,
  Printer,
  Edit,
  Trash2,
  Eye,
  Building2,
  Search,
  Heart,
  Camera,
  Globe,
  FileText,
  AlertCircle,
  ShieldCheck,
  Info,
  Database,
  WifiOff
} from 'lucide-react';
import * as XLSX from 'xlsx';

import { Pilgrim, ViewState, UserSettings } from './types';
import { getGregorianDate, getHijriDate, getHajjCountdown, calculateAge } from './utils/dateUtils';

// --- Sub-components ---

const LoginPage = ({ onLogin, error }: { onLogin: (u: string, p: string) => void, error: string }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-emerald-900 bg-opacity-95 p-4" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&q=80&w=2070")', backgroundBlendMode: 'overlay', backgroundSize: 'cover' }}>
      <div className="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-full max-w-md border border-emerald-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border-4 border-emerald-50">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-emerald-900 font-amiri mb-1">نظام إدارة الحجاج</h1>
          <p className="text-emerald-700 font-medium text-sm">المؤطر المرافق عبد الغفور صادق</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-bold">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">اسم المستخدم</label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">كلمة المرور</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-medium"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all active:scale-95 mt-2"
          >
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [pilgrims, setPilgrims] = useState<Pilgrim[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    username: 'admin',
    password: 'password123',
    language: 'ar',
    theme: 'light',
    hijriOffset: 0
  });
  const [selectedPilgrimId, setSelectedPilgrimId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const t = useMemo(() => {
    const dicts: Record<string, any> = {
      ar: {
        dashboard: "الرئيسية",
        list: "قائمة الحجاج",
        add: "إضافة حاج أو حاجة",
        housing: "الإسكان",
        settings: "الإعدادات",
        about: "حول التطبيق",
        logout: "تسجيل الخروج",
        print: "طباعة",
        pdf: "تحميل PDF",
        export: "تصدير إكسيل",
        save: "حفظ الاستمارة",
        cancel: "إلغاء",
        rt: "ر.ت",
        fullName: "اسم الحاج كاملا",
        cin: "رقم البطاقة الوطنية",
        passport: "رقم الجواز",
        birth: "تاريخ الازدياد",
        age: "السن",
        address: "العنوان",
        phone: "الهاتف",
        relative: "اسم أحد الأقارب",
        kinship: "نوع القرابة",
        relPhone: "هاتفه",
        notes: "ملاحظات عامة",
        edu: "المستوى الدراسي",
        payment: "الأداء",
        companion: "نوع الرفيق",
        comm: "التواصل",
        housingMedina: "سكن المدينة المنورة",
        housingMecca: "سكن مكة المكرمة",
        hotel: "الفندق",
        floor: "الطابق",
        room: "رقم الغرفة",
        remaining: "متبقي لموسم الحج"
      }
    };
    return dicts[settings.language] || dicts.ar;
  }, [settings.language]);

  useEffect(() => {
    const savedPilgrims = localStorage.getItem('hajj_pilgrims');
    const savedSettings = localStorage.getItem('hajj_settings');
    const savedAuth = localStorage.getItem('hajj_auth');
    if (savedPilgrims) setPilgrims(JSON.parse(savedPilgrims));
    if (savedSettings) setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
    if (savedAuth === 'true') setIsAuthenticated(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('hajj_pilgrims', JSON.stringify(pilgrims));
  }, [pilgrims]);

  useEffect(() => {
    localStorage.setItem('hajj_settings', JSON.stringify(settings));
    document.documentElement.dir = 'rtl';
  }, [settings]);

  const handleLogin = (u: string, p: string) => {
    if (u === settings.username && p === settings.password) {
      setIsAuthenticated(true);
      localStorage.setItem('hajj_auth', 'true');
      setAuthError('');
    } else {
      setAuthError('خطأ في اسم المستخدم أو كلمة المرور');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('hajj_auth');
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(pilgrims);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pilgrims");
    XLSX.writeFile(wb, "Hajj_Pilgrims.xlsx");
  };

  const [formData, setFormData] = useState<Partial<Pilgrim>>({});

  useEffect(() => {
    if ((currentView === 'edit' || currentView === 'view') && selectedPilgrimId) {
      const p = pilgrims.find(i => i.id === selectedPilgrimId);
      if (p) setFormData(p);
    } else if (currentView === 'add') {
      const nextRT = pilgrims.length > 0 
        ? (Math.max(...pilgrims.map(p => parseInt(p.rt) || 0)) + 1).toString() 
        : "1";
      setFormData({
        id: Math.random().toString(36).substr(2, 9),
        rt: nextRT, fullName: '', cin: '', passportNumber: '', birthDate: '', age: 0,
        address: '', phone: '', relativeName: '', kinshipType: '', relativePhone: '',
        notes: '', educationLevel: '', paymentStatus: 'مؤدى', companionType: 'فردي',
        communicationMethod: 'واتساب', medinaHotel: '', medinaFloor: '', medinaRoom: '',
        meccaHotel: '', meccaFloor: '', meccaRoom: '', createdAt: Date.now()
      });
    }
  }, [currentView, selectedPilgrimId, pilgrims.length]);

  useEffect(() => {
    if (formData.birthDate) {
      const age = calculateAge(formData.birthDate);
      if (age !== formData.age) setFormData(prev => ({ ...prev, age }));
    }
  }, [formData.birthDate]);

  const addOrUpdatePilgrim = (p: Pilgrim) => {
    setPilgrims(prev => {
      const exists = prev.find(item => item.id === p.id);
      if (exists) {
        return prev.map(item => item.id === p.id ? p : item);
      }
      return [p, ...prev];
    });
  };

  const deletePilgrim = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الحاج؟')) {
      setPilgrims(prev => prev.filter(p => p.id !== id));
    }
  };

  if (!isAuthenticated) return <LoginPage onLogin={handleLogin} error={authError} />;

  const filteredPilgrims = pilgrims.filter(p => 
    p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || p.rt.includes(searchTerm)
  );

  const countdown = getHajjCountdown();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-emerald-600 text-white p-6 rounded-2xl shadow-xl flex items-center justify-between">
                <div><p className="text-white text-xs opacity-70 mb-1 font-bold">إجمالي الحجاج</p><h3 className="text-3xl font-bold">{pilgrims.length}</h3></div>
                <Users className="w-10 h-10 opacity-30" />
              </div>
              <div className="bg-rose-500 text-white p-6 rounded-2xl shadow-xl flex items-center justify-between">
                <div><p className="text-white text-xs opacity-70 mb-1 font-bold">كبار السن (+65)</p><h3 className="text-3xl font-bold">{pilgrims.filter(p => p.age >= 65).length}</h3></div>
                <Heart className="w-10 h-10 opacity-30" />
              </div>
              <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-xl flex items-center justify-between">
                <div><p className="text-white text-xs opacity-70 mb-1 font-bold">الأداء (مكتمل)</p><h3 className="text-3xl font-bold">{pilgrims.filter(p => p.paymentStatus === 'مؤدى').length}</h3></div>
                <ShieldCheck className="w-10 h-10 opacity-30" />
              </div>
              <div className="bg-amber-500 text-white p-6 rounded-2xl shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-white text-xs opacity-70 mb-1 font-bold">العد التنازلي للحج</p>
                  <div className="flex gap-2 items-baseline">
                    <span className="text-2xl font-bold">{countdown.months}</span><span className="text-[10px] font-bold">أشهر</span>
                    <span className="text-2xl font-bold">{countdown.days}</span><span className="text-[10px] font-bold">يوم</span>
                  </div>
                </div>
                <Clock className="w-10 h-10 opacity-30" />
              </div>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><Calendar className="text-emerald-600" /> مرحباً بك في إدارة الحجاج</h2>
              <div className="mt-8 p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-emerald-100"><span className="text-emerald-600 font-black">ص</span></div>
                <div><p className="font-bold text-emerald-900">المؤطر المرافق</p><p className="text-emerald-700 font-medium">عبد الغفور صادق</p></div>
              </div>
            </div>
          </div>
        );
      case 'list':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between no-print">
              <h2 className="text-xl font-bold text-slate-800">{t.list}</h2>
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:flex-none">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" placeholder="بحث..." className="pr-10 pl-4 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 w-full md:w-64" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-xs font-bold border border-slate-200"><Printer size={16} /> {t.print}</button>
                  <button onClick={() => window.print()} className="bg-slate-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-xs font-bold shadow-sm"><FileText size={16} /> {t.pdf}</button>
                  <button onClick={exportToExcel} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-xs font-bold shadow-sm"><Download size={16} /> {t.export}</button>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
                  <tr>
                    <th className="px-6 py-4 border-b">ر.ت</th>
                    <th className="px-6 py-4 border-b">الاسم الكامل</th>
                    <th className="px-6 py-4 border-b">رقم البطاقة</th>
                    <th className="px-6 py-4 border-b">السن</th>
                    <th className="px-6 py-4 border-b">الهاتف</th>
                    <th className="px-6 py-4 border-b text-center no-print">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPilgrims.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-bold">{p.rt}</td>
                      <td className="px-6 py-4 font-bold">{p.fullName}</td>
                      <td className="px-6 py-4">{p.cin}</td>
                      <td className="px-6 py-4">{p.age} سنة</td>
                      <td className="px-6 py-4" dir="ltr">{p.phone}</td>
                      <td className="px-6 py-4 no-print">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => { setSelectedPilgrimId(p.id); setCurrentView('view'); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={18} /></button>
                          <button onClick={() => { setSelectedPilgrimId(p.id); setCurrentView('edit'); }} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"><Edit size={18} /></button>
                          <button onClick={() => deletePilgrim(p.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'housing':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2"><Building2 className="text-emerald-600" /> {t.housing}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-sm">
                <thead className="bg-slate-50 text-slate-500 font-bold">
                  <tr>
                    <th className="px-6 py-4 border-b">الحاج</th>
                    <th className="px-6 py-4 border-b">{t.housingMedina}</th>
                    <th className="px-6 py-4 border-b">{t.housingMecca}</th>
                    <th className="px-6 py-4 border-b text-center">تعديل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pilgrims.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-bold">{p.fullName}</td>
                      <td className="px-6 py-4">{p.medinaHotel} <span className="text-slate-400 block text-[10px]">{p.medinaFloor} / {p.medinaRoom}</span></td>
                      <td className="px-6 py-4">{p.meccaHotel} <span className="text-slate-400 block text-[10px]">{p.meccaFloor} / {p.meccaRoom}</span></td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => { setSelectedPilgrimId(p.id); setCurrentView('edit'); }} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Edit size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'add':
      case 'edit':
        return (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden max-w-5xl mx-auto">
            <div className="p-6 bg-emerald-600 text-white flex items-center justify-between no-print">
              <h2 className="text-xl font-bold">{currentView === 'add' ? t.add : 'تعديل استمارة حاج'}</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()} className="bg-emerald-500 hover:bg-emerald-400 px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-bold border border-emerald-400 shadow-sm transition-transform active:scale-95"><Printer size={16} /> {t.print}</button>
                <button type="button" onClick={() => window.print()} className="bg-emerald-500 hover:bg-emerald-400 px-4 py-2 rounded-lg flex items-center gap-2 text-xs font-bold border border-emerald-400 shadow-sm transition-transform active:scale-95"><FileText size={16} /> {t.pdf}</button>
                <button onClick={() => setCurrentView('list')} className="p-2 hover:bg-emerald-700 rounded-full transition-colors"><X size={20} /></button>
              </div>
            </div>
            <div className="hidden print:block text-center border-b p-10">
               <h1 className="text-3xl font-black font-amiri text-emerald-900 mb-2">استمارة معلومات الحاج - موسم 1447</h1>
               <p className="text-emerald-700 font-bold">المؤطر المرافق: عبد الغفور صادق</p>
               <div className="flex justify-between mt-4 text-xs font-black text-slate-500">
                  <span>الهجري: {getHijriDate(settings.hijriOffset)}</span>
                  <span>الميلادي: {getGregorianDate()}</span>
               </div>
            </div>

            <form className="p-8 space-y-6" onSubmit={(e) => { 
              e.preventDefault(); 
              addOrUpdatePilgrim(formData as Pilgrim); 
              setSelectedPilgrimId(null); 
              setCurrentView('list'); 
            }}>
              <div className="flex flex-col md:flex-row-reverse gap-8 items-start">
                <div className="w-full md:w-32 flex flex-col items-center">
                   <div className="w-32 h-40 border-2 border-dashed border-slate-300 rounded-xl overflow-hidden flex items-center justify-center relative bg-slate-50 shadow-inner">
                    {formData.photoBase64 ? (
                      <img src={formData.photoBase64} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-2"><Camera className="mx-auto text-slate-300 mb-2" size={32} /><span className="text-[10px] text-slate-400 font-bold">صورة الحاج</span></div>
                    )}
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer no-print" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setFormData({ ...formData, photoBase64: reader.result as string });
                        reader.readAsDataURL(file);
                      }
                    }} />
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">1 {t.rt}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold bg-slate-50 cursor-not-allowed" value={formData.rt || ''} readOnly /></div>
                  <div className="lg:col-span-2"><label className="block text-xs font-bold text-slate-700 mb-1">2 {t.fullName}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.fullName || ''} onChange={e => setFormData({...formData, fullName: e.target.value})} required /></div>
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">3 {t.cin}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.cin || ''} onChange={e => setFormData({...formData, cin: e.target.value})} required /></div>
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">4 {t.passport}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.passportNumber || ''} onChange={e => setFormData({...formData, passportNumber: e.target.value})} required /></div>
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">5 {t.birth}</label><input type="date" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.birthDate || ''} onChange={e => setFormData({...formData, birthDate: e.target.value})} /></div>
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">6 {t.age}</label><input type="number" className="w-full p-2.5 border rounded-lg text-sm font-bold bg-slate-50" value={formData.age || ''} readOnly /></div>
                  <div><label className="block text-xs font-bold text-slate-700 mb-1">8 {t.phone}</label><input type="tel" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                  <div className="lg:col-span-2"><label className="block text-xs font-bold text-slate-700 mb-1">7 {t.address}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} /></div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 rounded-2xl border border-blue-100 bg-blue-50/30">
                <div className="space-y-4">
                  <div className="text-blue-800 font-bold text-xs flex items-center gap-2 border-b border-blue-200 pb-1"><Building2 size={14} /> {t.housingMedina}</div>
                  <div className="grid grid-cols-1 gap-2">
                    <input type="text" placeholder={t.hotel} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.medinaHotel || ''} onChange={e => setFormData({...formData, medinaHotel: e.target.value})} />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder={t.floor} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.medinaFloor || ''} onChange={e => setFormData({...formData, medinaFloor: e.target.value})} />
                      <input type="text" placeholder={t.room} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.medinaRoom || ''} onChange={e => setFormData({...formData, medinaRoom: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-emerald-800 font-bold text-xs flex items-center gap-2 border-b border-emerald-200 pb-1"><Building2 size={14} /> {t.housingMecca}</div>
                  <div className="grid grid-cols-1 gap-2">
                    <input type="text" placeholder={t.hotel} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.meccaHotel || ''} onChange={e => setFormData({...formData, meccaHotel: e.target.value})} />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" placeholder={t.floor} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.meccaFloor || ''} onChange={e => setFormData({...formData, meccaFloor: e.target.value})} />
                      <input type="text" placeholder={t.room} className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.meccaRoom || ''} onChange={e => setFormData({...formData, meccaRoom: e.target.value})} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 text-emerald-800 font-bold text-xs border-b pb-1">معلومات الاتصال عند الحاجة (9-11)</div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">9 {t.relative}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.relativeName || ''} onChange={e => setFormData({...formData, relativeName: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">10 {t.kinship}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.kinshipType || ''} onChange={e => setFormData({...formData, kinshipType: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-slate-600 mb-1">11 {t.relPhone}</label><input type="tel" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.relativePhone || ''} onChange={e => setFormData({...formData, relativePhone: e.target.value})} /></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div><label className="block text-xs font-bold text-slate-700 mb-1">13 {t.edu}</label><input type="text" className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.educationLevel || ''} onChange={e => setFormData({...formData, educationLevel: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-slate-700 mb-1">14 {t.payment}</label><select className="w-full p-2.5 border rounded-lg text-sm font-bold" value={formData.paymentStatus || 'مؤدى'} onChange={e => setFormData({...formData, paymentStatus: e.target.value})}><option value="مؤدى">مؤدى</option><option value="غير مؤدى">غير مؤدى</option></select></div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">15 {t.companion}</label>
                  <select 
                    className="w-full p-2.5 border rounded-lg text-sm font-bold" 
                    value={formData.companionType || 'فردي'} 
                    onChange={e => setFormData({...formData, companionType: e.target.value})}
                  >
                    <option value="فردي">فردي</option>
                    <option value="زوج">زوج</option>
                    <option value="زوجة">زوجة</option>
                    <option value="أم">أم</option>
                    <option value="رفقة آمنة">رفقة آمنة</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">16 {t.comm}</label>
                  <select 
                    className="w-full p-2.5 border rounded-lg text-sm font-bold" 
                    value={formData.communicationMethod || 'واتساب'} 
                    onChange={e => setFormData({...formData, communicationMethod: e.target.value})}
                  >
                    <option value="تواصل مباشر">تواصل مباشر</option>
                    <option value="واتساب">واتساب</option>
                  </select>
                </div>
              </div>

              <div><label className="block text-xs font-bold text-slate-700 mb-1">12 {t.notes}</label><textarea rows={3} className="w-full p-3 border rounded-xl text-sm font-bold" value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="الحالة الصحية، الاستعداد النفسي..." /></div>

              <div className="flex gap-4 pt-4 no-print">
                <button type="submit" className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-all">{t.save}</button>
                <button type="button" onClick={() => { setSelectedPilgrimId(null); setCurrentView('list'); }} className="px-10 bg-slate-100 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all">{t.cancel}</button>
              </div>
            </form>
          </div>
        );
      case 'view':
        const p = pilgrims.find(i => i.id === selectedPilgrimId);
        return p ? (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden max-w-4xl mx-auto animate-fade-in print:shadow-none print:border-0">
             <div className="p-6 bg-emerald-600 text-white flex items-center justify-between no-print">
              <h2 className="text-xl font-bold">معاينة استمارة الحاج</h2>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="bg-amber-500 hover:bg-amber-400 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-black shadow-lg transition-transform active:scale-95"><Printer size={18} /> {t.print}</button>
                <button onClick={() => window.print()} className="bg-slate-700 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-black shadow-lg transition-transform active:scale-95"><FileText size={18} /> {t.pdf}</button>
                <button onClick={() => { setSelectedPilgrimId(null); setCurrentView('list'); }} className="p-2 hover:bg-emerald-700 rounded-full"><X size={20} /></button>
              </div>
            </div>
            <div className="p-10 space-y-8 print:p-0">
              <div className="text-center border-b pb-6 hidden print:block">
                 <h1 className="text-3xl font-black font-amiri text-emerald-900 mb-2">استمارة معلومات الحاج - موسم 1447</h1>
                 <p className="text-emerald-700 font-bold">المؤطر المرافق: عبد الغفور صادق</p>
                 <div className="flex justify-between mt-4 text-xs font-black text-slate-500">
                    <span>الهجري: {getHijriDate(settings.hijriOffset)}</span>
                    <span>الميلادي: {getGregorianDate()}</span>
                 </div>
              </div>
              <div className="flex flex-col md:flex-row-reverse gap-8 items-start">
                <div className="w-32 h-40 bg-slate-50 border rounded-xl overflow-hidden shadow-sm flex-shrink-0">
                  {p.photoBase64 ? <img src={p.photoBase64} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-200"><Users size={40} /></div>}
                </div>
                <div className="flex-1 grid grid-cols-2 gap-y-4 gap-x-8 text-sm font-bold text-right">
                  <div className="col-span-2 border-b pb-2 mb-2 text-emerald-800 text-xs">البيانات الشخصية</div>
                  <div><span className="text-slate-400 block text-[10px]">ر.ت:</span> {p.rt}</div>
                  <div><span className="text-slate-400 block text-[10px]">الاسم الكامل:</span> {p.fullName}</div>
                  <div><span className="text-slate-400 block text-[10px]">رقم البطاقة:</span> {p.cin}</div>
                  <div><span className="text-slate-400 block text-[10px]">رقم الجواز:</span> {p.passportNumber}</div>
                  <div><span className="text-slate-400 block text-[10px]">تاريخ الازدياد:</span> {p.birthDate}</div>
                  <div><span className="text-slate-400 block text-[10px]">السن:</span> {p.age} سنة</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm font-bold text-right pt-4">
                <div className="space-y-4">
                  <div className="border-b pb-1 text-emerald-800 text-xs">سكن المدينة المنورة</div>
                  <div className="bg-blue-50/50 p-4 rounded-xl">
                    <p><span className="text-slate-400 text-[10px]">الفندق:</span> {p.medinaHotel || '---'}</p>
                    <p><span className="text-slate-400 text-[10px]">الطابق / الغرفة:</span> {p.medinaFloor || '-'} / {p.medinaRoom || '-'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="border-b pb-1 text-emerald-800 text-xs">سكن مكة المكرمة</div>
                  <div className="bg-emerald-50/50 p-4 rounded-xl">
                    <p><span className="text-slate-400 text-[10px]">الفندق:</span> {p.meccaHotel || '---'}</p>
                    <p><span className="text-slate-400 text-[10px]">الطابق / الغرفة:</span> {p.meccaFloor || '-'} / {p.meccaRoom || '-'}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm font-bold text-right">
                <div className="space-y-2">
                  <div className="border-b pb-1 text-emerald-800 text-xs">بيانات الرفقة والتواصل</div>
                  <p><span className="text-slate-400 text-[10px]">نوع الرفيق:</span> {p.companionType}</p>
                  <p><span className="text-slate-400 text-[10px]">وسيلة التواصل:</span> {p.communicationMethod}</p>
                </div>
                <div className="space-y-2">
                  <div className="border-b pb-1 text-emerald-800 text-xs">الأداء والتعليم</div>
                  <p><span className="text-slate-400 text-[10px]">الأداء:</span> {p.paymentStatus}</p>
                  <p><span className="text-slate-400 text-[10px]">المستوى الدراسي:</span> {p.educationLevel}</p>
                </div>
              </div>
              <div className="pt-4">
                <div className="border-b pb-1 text-emerald-800 text-xs mb-3">ملاحظات عامة</div>
                <div className="bg-stone-50 p-6 rounded-xl italic text-slate-700 font-bold border-r-4 border-emerald-500">{p.notes || 'لا توجد ملاحظات.'}</div>
              </div>
            </div>
          </div>
        ) : null;
      case 'settings':
        return (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden max-w-2xl mx-auto">
            <div className="p-6 bg-slate-800 text-white flex items-center justify-between">
              <h2 className="text-xl font-bold">{t.settings}</h2>
              <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Obscured Username and Password fields in settings for privacy */}
                <div>
                  <label className="block text-slate-500 mb-1 text-xs font-bold">تغيير اسم المستخدم</label>
                  <input 
                    type="password" 
                    placeholder="اسم المستخدم الجديد" 
                    className="w-full p-2.5 border rounded-lg font-bold" 
                    value={settings.username} 
                    onChange={e => setSettings({...settings, username: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-xs font-bold">تغيير كلمة المرور</label>
                  <input 
                    type="password" 
                    placeholder="كلمة المرور الجديدة" 
                    className="w-full p-2.5 border rounded-lg font-bold" 
                    value={settings.password} 
                    onChange={e => setSettings({...settings, password: e.target.value})} 
                  />
                </div>
              </div>
              <div className="pt-4 border-t flex gap-4">
                <button onClick={() => setSettings({...settings, theme: settings.theme === 'light' ? 'dark' : 'light'})} className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-bold flex items-center gap-2 border border-slate-200 transition-colors hover:bg-slate-200">
                  {settings.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />} تغيير المظهر ({settings.theme === 'light' ? 'ليلي' : 'نهاري'})
                </button>
              </div>
              <button onClick={() => { alert('تم الحفظ بنجاح'); setCurrentView('dashboard'); }} className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg mt-4 transition-transform active:scale-95">حفظ التغييرات</button>
            </div>
          </div>
        );
      case 'about':
        return (
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden max-w-2xl mx-auto animate-fade-in">
             <div className="p-6 bg-emerald-700 text-white flex items-center justify-between">
                <h2 className="text-xl font-bold flex items-center gap-2"><Info size={20} /> حول التطبيق</h2>
                <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-emerald-800 rounded-full transition-colors"><X size={20} /></button>
             </div>
             <div className="p-10 space-y-8">
                <div className="text-center space-y-4">
                   <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-inner">
                      <ShieldCheck size={48} />
                   </div>
                   <h3 className="text-2xl font-black text-emerald-900 font-amiri">نظام إدارة الحجاج - إصدار 2026</h3>
                   <p className="text-slate-600 font-bold max-w-md mx-auto">
                      تطبيق خاص وحصري للمؤطر المرافق <span className="text-emerald-700 font-black">عبد الغفور صادق</span> لإدارة وتتبع شؤون الحجاج بكل دقة ويسر.
                   </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-xl shadow-sm text-emerald-600"><WifiOff size={24} /></div>
                      <div>
                         <h4 className="font-black text-emerald-900 mb-1">يعمل بدون إنترنت</h4>
                         <p className="text-xs text-emerald-700 font-medium">تم تصميم التطبيق ليعمل في ظروف التنقل الصعبة داخل المشاعر دون الحاجة لاتصال بالشبكة.</p>
                      </div>
                   </div>
                   <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-xl shadow-sm text-blue-600"><Database size={24} /></div>
                      <div>
                         <h4 className="font-black text-blue-900 mb-1">تخزين محلي آمن</h4>
                         <p className="text-xs text-blue-700 font-medium">يتم حفظ جميع بيانات الحجاج وصورهم محلياً على جهازك الخاص لضمان سرعة الوصول والخصوصية التامة.</p>
                      </div>
                   </div>
                </div>

                <div className="pt-6 border-t text-center">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">تطوير خاص لخدمة ضيوف الرحمن</p>
                </div>
             </div>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${settings.theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-stone-50 text-slate-900'} no-print overflow-x-hidden`}>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-[45] lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 right-0 z-50 w-72 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'} ${settings.theme === 'dark' ? 'bg-slate-900 border-l-slate-800' : 'bg-white border-l-slate-100'} border-l flex flex-col shadow-2xl no-print order-last`}>
        <div className="p-8 border-b border-slate-100/10 text-right">
          <h1 className="text-2xl font-bold text-emerald-600 font-amiri leading-tight">إدارة الحجاج 1447</h1>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">المؤطر عبد الغفور صادق</p>
        </div>
        
        <nav className="flex-1 p-6 space-y-1 text-right">
          <button onClick={() => { setCurrentView('dashboard'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'dashboard' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><LayoutDashboard size={18} /> {t.dashboard}</button>
          <button onClick={() => { setCurrentView('list'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'list' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><Users size={18} /> {t.list}</button>
          <button onClick={() => { setCurrentView('add'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'add' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><UserPlus size={18} /> {t.add}</button>
          <button onClick={() => { setCurrentView('housing'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'housing' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><Building2 size={18} /> {t.housing}</button>
          <button onClick={() => { setCurrentView('settings'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'settings' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><SettingsIcon size={18} /> {t.settings}</button>
          <button onClick={() => { setCurrentView('about'); setSidebarOpen(false); }} className={`w-full flex items-center justify-start gap-4 px-4 py-3 rounded-xl font-bold transition-all ${currentView === 'about' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-emerald-50'}`}><Info size={18} /> {t.about}</button>
          <div className="pt-4 border-t border-slate-100/10 mt-4">
            <button onClick={handleLogout} className="w-full flex items-center justify-start gap-4 px-4 py-3 text-rose-500 font-bold text-sm hover:bg-rose-50 rounded-xl transition-all"><LogOut size={18} /> {t.logout}</button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className={`${settings.theme === 'dark' ? 'bg-slate-900' : 'bg-white'} border-b border-slate-100 p-3 px-6 flex items-center justify-between no-print shadow-sm h-20`}>
          
          {/* RIGHT: Sidebar Toggle & App Title - Sidebar Toggle is now FAR RIGHT */}
          <div className="flex items-center gap-4">
             <button onClick={(e) => { e.stopPropagation(); setSidebarOpen(true); }} className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-800">
                <Menu size={28} />
             </button>
             <div className="flex flex-col items-start ml-2">
                <h2 className="text-xl font-black text-emerald-700 font-amiri leading-none mb-1">إدارة الحجاج</h2>
                <p className="text-[10px] font-bold text-slate-400 whitespace-nowrap">المؤطر المرافق: <span className="text-slate-600 font-black">عبد الغفور صادق</span></p>
             </div>
          </div>

          {/* MIDDLE: Countdown & Dates */}
          <div className="hidden md:flex items-center gap-8 h-full">
            <div className="flex flex-col items-center justify-center h-full px-6 border-x border-slate-50">
               <span className="text-[10px] font-bold text-slate-400 mb-0.5">{t.remaining}</span>
               <div className="flex gap-2 items-baseline font-black text-emerald-600">
                  <span className="text-lg">{countdown.months}</span>
                  <span className="text-[10px]">أشهر</span>
                  <span className="text-slate-300 mx-1">&</span>
                  <span className="text-lg">{countdown.days}</span>
                  <span className="text-[10px]">أيام</span>
               </div>
            </div>

            <div className="flex items-center gap-4 h-full">
               <div className="bg-amber-50 p-2.5 rounded-xl text-amber-600 border border-amber-100">
                  <Calendar size={28} />
               </div>
               <div className="flex flex-col items-start">
                  <span className="text-sm font-black text-slate-800 leading-none mb-1">{getHijriDate(settings.hijriOffset)}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{getGregorianDate()}</span>
               </div>
            </div>
          </div>

          {/* LEFT: Theme Toggle & Logout */}
          <div className="flex items-center gap-6">
             <button onClick={() => setSettings({...settings, theme: settings.theme === 'light' ? 'dark' : 'light'})} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
               {settings.theme === 'light' ? <Moon size={26} /> : <Sun size={26} />}
             </button>
             <button onClick={handleLogout} className="p-2 hover:bg-rose-50 rounded-full transition-colors text-rose-500" title={t.logout}>
                <LogOut size={26} />
             </button>
          </div>
        </header>

        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full flex-1">
          {renderView()}
        </div>
      </main>
    </div>
  );
}
