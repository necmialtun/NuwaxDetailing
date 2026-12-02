import React,{useEffect,useState} from 'react';
import{createRoot}from'react-dom/client';
import{Home,CalendarDays,ClipboardList,UserRound,CarFront,Clock3,Star,ArrowLeft,ChevronRight,CheckCircle2,ShieldCheck,Phone,MapPin,Settings,Plus,Trash2,Coins,Menu,X,LockKeyhole}from'lucide-react';
import './index.css';
const times=Array.from({length:19},(_,i)=>{let m=9*60+i*30;return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`});
const dayISO=(d)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateLabel=(s)=>new Date(`${s}T12:00:00`).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'});
const toMin=(s)=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const storage=(key,initial)=>{try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}};
const API=import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
function App(){
 const [user,setUser]=useState(null);
 const [token,setToken]=useState('');
 const [authMode,setAuthMode]=useState('login');
 const [authForm,setAuthForm]=useState({full_name:'',email:'',phone:'',password:''});
 const [authError,setAuthError]=useState('');
 const [authBusy,setAuthBusy]=useState(false);
 const [vehicles, setVehicles] = useState([]);

const [vehicleForm, setVehicleForm] = useState({
    plate: '',
    brand: '',
    model: '',
    vehicle_type: 'Otomobil'
});

const [vehicleError, setVehicleError] = useState('');
const [vehicleBusy, setVehicleBusy] = useState(false);
const [showVehicleForm, setShowVehicleForm] = useState(false);
 const openAuth=()=>{setAuthError('');setPage('auth');setMenu(false);};
 // Kayitli araclari getir
useEffect(() => {
    setVehicles([]);
    setVehicleError('');
    setShowVehicleForm(false);
    setVehicleForm({
        plate: '',
        brand: '',
        model: '',
        vehicle_type: 'Otomobil'
    });

    if (!token) return;

    const controller = new AbortController();

    fetch(API + '/vehicles', {
        headers: {
            Authorization: 'Bearer ' + token
        },
        signal: controller.signal
    })
    .then(async r => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        return data;
    })
    .then(data => setVehicles(data))
    .catch(error => {
        if (error.name !== 'AbortError') {
            setVehicleError(error.message);
        }
    });

    return () => controller.abort();
}, [token]);

// Yeni arac kaydet
const addVehicle = async (e) => {
    e.preventDefault();
    setVehicleBusy(true);
    setVehicleError('');

    try {
        const response = await fetch(API + '/vehicles', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token
            },
            body: JSON.stringify(vehicleForm)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        setVehicles(prev => [data.vehicle, ...prev]);

        setVehicleForm({
            plate: '',
            brand: '',
            model: '',
            vehicle_type: 'Otomobil'
        });

        setShowVehicleForm(false);

    } catch (error) {
        setVehicleError(error.message);
    } finally {
        setVehicleBusy(false);
    }
};
 const submitAuth=async(e)=>{
  e.preventDefault();setAuthBusy(true);setAuthError('');
  try {
   const send=async(path,body)=>{const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await r.json();if(!r.ok)throw new Error(data.error||'İşlem başarısız');return data;};
   if(authMode==='register')await send('/register',authForm);
   const login=await send('/login',{email:authForm.email,password:authForm.password});
   const r=await fetch(API+'/me',{headers:{Authorization:'Bearer '+login.token}});
   if(!r.ok)throw new Error('Oturum doğrulanamadı');
   const u=await r.json();setUser(u);setToken(login.token);setAuthForm({full_name:'',email:'',phone:'',password:''});setPage('profile');
  }catch(e){setAuthError(e.message||'Bağlantı hatası');}finally{setAuthBusy(false);}
 };
 const logout=()=>{setUser(null);setToken('');setAuthError('');setPage('home');};

const [services,setServices]=useState([]);
const [loading,setLoading]=useState(true);
const [apiError,setApiError]=useState('');
useEffect(()=>{
 const controller=new AbortController();
 fetch(API+'/services',{signal:controller.signal})
 .then(r=>{if(!r.ok)throw new Error('API hatasi');return r.json()})
 .then(rows=>{
 const keys={1:'exterior',2:'wash',3:'detail',4:'polish',5:'coat'};
 const icons={1:'🚿',2:'🚘',3:'🧽',4:'✨',5:'🛡️'};
 setServices(rows.map(r=>({id:keys[r.id]||String(r.id),dbId:r.id,name:r.name,duration:Number(r.duration_minutes),price:Number(r.price),points:Number(r.loyalty_points),icon:icons[r.id]||'🚘',desc:r.description||''})));
 setLoading(false);
 }).catch(e=>{if(e.name!=='AbortError'){setApiError('Hizmetler yüklenemedi. Backend sunucusunu kontrol edin.');setLoading(false)}});
 return ()=>controller.abort();
},[]);
const [page,setPage]=useState('home'), [step,setStep]=useState(0), [service,setService]=useState(''), [date,setDate]=useState(dayISO(new Date())), [time,setTime]=useState('');
const [appointments,setAppointments]=useState([]), [menu,setMenu]=useState(false), [message,setMessage]=useState('');
const [vehicleId,setVehicleId]=useState(''), [slots,setSlots]=useState([]), [slotBusy,setSlotBusy]=useState(false), [slotError,setSlotError]=useState(''), [refresh,setRefresh]=useState(0);
const [bookingBusy,setBookingBusy]=useState(false), [listBusy,setListBusy]=useState(false), [listError,setListError]=useState(''), [cancelBusy,setCancelBusy]=useState(null), [receipt,setReceipt]=useState(null);
const [adminRows,setAdminRows]=useState([]), [adminBusy,setAdminBusy]=useState(false), [adminError,setAdminError]=useState('');
 const [adminAction,setAdminAction]=useState(null), [actionError,setActionError]=useState(''), [actionMessage,setActionMessage]=useState('');
 const [loyalty,setLoyalty]=useState(null), [loyaltyBusy,setLoyaltyBusy]=useState(false), [loyaltyError,setLoyaltyError]=useState('');
 const chosen=services.find(s=>s.id===service), selectedVehicle=vehicles.find(v=>String(v.id)===vehicleId);
const today=dayISO(new Date());
const money=v=>Number(v).toLocaleString('tr-TR',{style:'currency',currency:'TRY'});
const formatTime=v=>new Date(v).toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
const formatDate=v=>new Date(v).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const statuses={pending:'Onay bekliyor',confirmed:'Onaylandı',in_progress:'İşlem devam ediyor',completed:'Tamamlandı',cancelled:'İptal edildi'};
const request=async(path,options={})=>{
 const r=await fetch(API+path,{...options,headers:{Authorization:'Bearer '+token,...options.headers}});
 const data=await r.json();
 if(!r.ok)throw new Error(data.error||'İşlem başarısız');
 return data;
};
useEffect(()=>{
 setLoyalty(null);setLoyaltyError('');setActionError('');setActionMessage('');setAdminRows([]);setAdminError('');setAppointments([]);setReceipt(null);setVehicleId('');setSlots([]);setTime('');
},[token]);
useEffect(()=>{
 if(!token||page!=='booking'||step!==3||!chosen||!date)return;
 const controller=new AbortController();
 setSlots([]);setTime('');setSlotBusy(true);setSlotError('');
 request('/availability?'+new URLSearchParams({date,service_id:chosen.dbId}),{signal:controller.signal})
 .then(data=>{if(!controller.signal.aborted)setSlots(data)})
 .catch(e=>{if(!controller.signal.aborted)setSlotError(e.message)})
 .finally(()=>{if(!controller.signal.aborted)setSlotBusy(false)});
 return ()=>controller.abort();
},[token,page,step,date,service,chosen?.dbId,refresh]);
useEffect(()=>{
 if(!token||page!=='appointments')return;
 const controller=new AbortController();
 setListBusy(true);setListError('');
 request('/appointments',{signal:controller.signal})
 .then(data=>{if(!controller.signal.aborted)setAppointments(data)})
 .catch(e=>{if(!controller.signal.aborted)setListError(e.message)})
 .finally(()=>{if(!controller.signal.aborted)setListBusy(false)});
 return ()=>controller.abort();
},[token,page,refresh]);
useEffect(()=>{
 if(!token||user?.role!=='admin'||page!=='admin')return;
 const controller=new AbortController();setAdminRows([]);setAdminBusy(true);setAdminError('');
 request('/admin/appointments',{signal:controller.signal}).then(data=>{if(!controller.signal.aborted)setAdminRows(data)}).catch(e=>{if(!controller.signal.aborted)setAdminError(e.message)}).finally(()=>{if(!controller.signal.aborted)setAdminBusy(false)});
 return ()=>controller.abort();
},[token,user?.role,page,refresh]);
useEffect(()=>{
 if(!token||page!=='profile')return;
 const controller=new AbortController();setLoyalty(null);setLoyaltyBusy(true);setLoyaltyError('');
 request('/loyalty',{signal:controller.signal}).then(data=>{if(!controller.signal.aborted)setLoyalty(data)}).catch(e=>{if(!controller.signal.aborted)setLoyaltyError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoyaltyBusy(false)});
 return ()=>controller.abort();
},[token,page,refresh]);
const changeStatus=async(id,status)=>{
 if(adminAction!==null||user?.role!=='admin'||!window.confirm('Randevu durumu değiştirilsin mi?'))return;
 setAdminAction(id);setActionError('');setActionMessage('');
 try{const data=await request('/admin/appointments/'+id+'/status',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
 setActionMessage('Randevu güncellendi.'+(data.appointment.points_earned>0?' Müşteriye '+data.appointment.points_earned+' puan yüklendi.':''));setRefresh(v=>v+1);
 }catch(e){setActionError(e.message);}finally{setAdminAction(null);}
};
const begin=(id)=>{
 if(bookingBusy||cancelBusy!==null||adminAction!==null)return;
 if(!user){openAuth();return;}
 if(!services.length){window.alert(apiError||'Hizmetler henüz hazır değil.');return;}
 setVehicleId(vehicles.length===1?String(vehicles[0].id):'');setService(id||'');setStep(0);setDate(today);setTime('');setSlots([]);setMessage('');setPage('booking');window.scrollTo(0,0);
};
const navigate=p=>{
 if(bookingBusy||cancelBusy!==null||adminAction!==null)return;
 if(p==='admin'&&user?.role!=='admin')return;
  if(['profile','appointments'].includes(p)&&!user){openAuth();return;}
 setPage(p);setMenu(false);setMessage('');window.scrollTo(0,0);
};
const create=async()=>{
 if(bookingBusy||!selectedVehicle||!chosen||!time)return;
 setBookingBusy(true);setMessage('');
 try{
 const data=await request('/appointments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({vehicle_id:Number(vehicleId),service_id:Number(chosen.dbId),start_time:time})});
 setReceipt({...data.appointment,service_name:chosen.name,plate:selectedVehicle.plate});setPage('success');
 }catch(e){setMessage(e.message);setStep(3);setRefresh(v=>v+1);}
 finally{setBookingBusy(false);}
};
const cancelAppointment=async(id)=>{
 if(cancelBusy!==null||!window.confirm('Randevu iptal edilsin mi?'))return;
 setCancelBusy(id);setListError('');
 try{await request('/appointments/'+id+'/cancel',{method:'PATCH'});setAppointments(prev=>prev.map(a=>a.id===id?{...a,status:'cancelled'}:a));setRefresh(v=>v+1);}
 catch(e){setListError(e.message);}
 finally{setCancelBusy(null);}
};

const Header=({title,back})=><div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100 bg-white sticky top-0 z-20">{back?<button aria-label="Geri" onClick={()=>navigate(back)}><ArrowLeft size={22}/></button>:<CarFront size={28} className="text-blue-600"/>}<div className="flex-1"><h1 className="font-extrabold text-lg">{title||'NuWax Detailing'}</h1>{!title&&<p className="text-[11px] muted">Araç Yıkama & Detaylı Bakım</p>}</div><button aria-label="Menü" onClick={()=>setMenu(!menu)}><Menu size={22}/></button></div>;
const Bottom=()=> <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] flex bg-white border-t border-slate-200 z-30 pb-[env(safe-area-inset-bottom)]">{[[Home,'Ana Sayfa','home'],[CalendarDays,'Randevu Al','booking'],[ClipboardList,'Randevularım','appointments'],[UserRound,'Profil','profile']].map(([Icon,label,id])=><button key={id} className={`tab ${page===id?'selected':'text-slate-500'}`} onClick={()=>id==='booking'?begin():navigate(id)}><Icon size={21}/><span>{label}</span></button>)}</nav>;
const serviceCards=services.map(s=><button key={s.id} onClick={()=>begin(s.id)} className="card p-4 flex items-center gap-3 text-left w-full"><div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center text-3xl">{s.icon}</div><div className="flex-1"><div className="font-bold text-sm">{s.name}</div><p className="muted text-xs mt-1">{s.desc}</p><div className="flex gap-3 text-xs mt-2 text-slate-600"><span>◷ {s.duration} dk</span><b className="text-blue-700">{money(s.price)}</b></div></div><ChevronRight size={18} className="text-blue-600"/></button>);
return <div className="shell">{page==='home'?<><Header/><section className="hero p-6 flex flex-col justify-center"><div className="text-3xl font-black leading-tight max-w-64">Aracınız Hak Ettiği Bakımı Alsın</div><p className="text-sm text-blue-50 mt-3 max-w-64">Profesyonel yıkama, pasta cila ve detaylı bakım hizmetleri.</p><button className="btn mt-5 w-fit flex items-center gap-2" onClick={()=>begin()}><CalendarDays size={18}/> Hemen Randevu Al</button></section><div className="grid grid-cols-3 gap-2 p-4"><div className="card p-3 text-center text-xs"><CalendarDays className="mx-auto text-blue-600 mb-2"/>Hızlı Randevu</div><div className="card p-3 text-center text-xs"><Star className="mx-auto text-blue-600 mb-2"/>Sadakat Puanı</div><div className="card p-3 text-center text-xs"><ShieldCheck className="mx-auto text-blue-600 mb-2"/>Profesyonel Bakım</div></div><section className="px-5 pb-6"><div className="flex justify-between items-center mb-3"><h2 className="font-extrabold text-lg">Hizmetlerimiz</h2><span className="text-xs text-blue-600">{services.length} hizmet</span></div><div className="space-y-3">{loading?<p>Hizmetler yükleniyor...</p>:apiError?<p className="text-red-600">{apiError}</p>:services.length===0?<p>Henüz hizmet yok.</p>:serviceCards}</div></section><section className="mx-5 p-4 rounded-2xl bg-blue-50 mb-5"><h3 className="font-bold text-blue-900">Her bakımda puan kazan!</h3><p className="text-sm text-slate-600 mt-1">Hizmet tamamlandığında puan kazan. 100 puana ücretsiz iç-dış yıkama hakkı; puan kullanımı yakında.</p><button className="text-sm font-bold text-blue-700 mt-2" onClick={()=>navigate('profile')}>Puanlarımı Gör →</button></section><div className="px-5 pb-6 flex flex-col gap-2 text-sm muted"><div className="flex gap-2 items-center"><Clock3 size={16}/> Her gün 09:00–18:00 (örnek saatler)</div><div className="flex gap-2 items-center"><MapPin size={16}/> İşletme adresi henüz tanımlanmadı</div></div></>:null}
{page==='booking'&&user?<><Header title="Randevu Oluştur" back="home"/><div className="px-5 py-4">
<div className="flex justify-between mb-8">{['Araç','Hizmet','Tarih','Saat','Onay'].map((t,i)=><div key={t} className="flex flex-col items-center gap-2 text-xs"><div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step>=i?'bg-blue-600 text-white':'bg-slate-100 text-slate-500'}`}>{step>i?'✓':i+1}</div>{t}</div>)}</div>
<h2 className="text-xl font-extrabold mb-4">{['Araç Seçin','Hizmet Seçin','Tarih Seçin','Saat Seçin','Randevu Özeti'][step]}</h2>
{step===0?<div className="space-y-3">{vehicleError&&<p className="text-red-600">{vehicleError}</p>}{vehicles.map(v=><button key={v.id} className={`service-choice ${vehicleId===String(v.id)?'active':''}`} onClick={()=>setVehicleId(String(v.id))}><div><b>{v.plate}</b><p className="muted text-xs">{v.brand} {v.model}</p></div><span>{vehicleId===String(v.id)?'◉':'◯'}</span></button>)}{!vehicles.length&&<><p className="muted">Kayıtlı araç bulunamadı.</p><button className="btn-outline w-full" onClick={()=>navigate('profile')}>Profilim / Araç Ekle</button></>}</div>:null}
{step===1?<div className="space-y-3">{services.map(s=><button key={s.id} className={`service-choice ${service===s.id?'active':''}`} onClick={()=>{setService(s.id);setTime('')}}><div><b>{s.icon} {s.name}</b><p className="muted text-xs mt-1">≈ {s.duration} dk · {money(s.price)}</p></div><span>{service===s.id?'◉':'◯'}</span></button>)}</div>:null}
{step===2?<><label className="block text-sm muted mb-2">Randevu tarihi</label><input className="field" type="date" min={today} max={dayISO(new Date(Date.now()+60*86400000))} value={date} onChange={e=>{setDate(e.target.value);setTime('')}}/>{date&&<p className="text-sm mt-4 text-blue-700">{dateLabel(date)}</p>}</>:null}
{step===3?<><div className="bg-slate-50 rounded-xl p-3 text-sm mb-4">{dateLabel(date)} · {chosen?.name} · {chosen?.duration} dk</div>{slotBusy?<p>Müsait saatler yükleniyor...</p>:slotError?<p className="text-red-600">{slotError}</p>:slots.length===0?<p className="muted">Bu tarihte müsait saat yok.</p>:<div className="grid grid-cols-3 gap-2">{slots.map(t=><button key={t.start_time} className={`slot ${time===t.start_time?'active':''}`} onClick={()=>{setTime(t.start_time);setMessage('')}}>{t.time}</button>)}</div>}<button className="text-blue-600 text-sm mt-4" onClick={()=>setRefresh(v=>v+1)}>Saatleri yenile</button></>:null}
{step===4?<div className="card p-4 space-y-3 text-sm"><p><b>Araç:</b> {selectedVehicle?.plate}</p><p><b>Hizmet:</b> {chosen?.name}</p><p><b>Tarih:</b> {dateLabel(date)}</p><p><b>Saat:</b> {formatTime(time)} – {formatTime(new Date(Date.parse(time)+(chosen?.duration||0)*60000))}</p><p><b>Ücret:</b> {money(chosen?.price)}</p><p className="muted text-xs">Ödeme işletmede yapılır. Randevu onay bekliyor olarak kaydedilir.</p></div>:null}
{message&&<p className="text-red-600 text-sm mt-4" role="alert">{message}</p>}
<div className="flex gap-2 mt-10">{step>0&&<button className="btn-outline" disabled={bookingBusy} onClick={()=>{setStep(v=>v-1);setMessage('')}}>Geri</button>}<button className="btn flex-1" disabled={bookingBusy||(step===0&&!selectedVehicle)||(step===1&&!chosen)||(step===2&&(!date||date<today||date>dayISO(new Date(Date.now()+60*86400000))))||(step===3&&(slotBusy||!slots.some(t=>t.start_time===time)))} onClick={()=>{setMessage('');if(step===4)create();else setStep(v=>v+1)}}>{bookingBusy?'Kaydediliyor...':step===4?'Randevuyu Oluştur':'Devam Et →'}</button></div></div></>:null}
{page==='success'&&receipt?<><Header title="Randevu Onayı" back="home"/><div className="p-7 text-center"><CheckCircle2 size={70} className="text-green-500 mx-auto mt-14"/><h2 className="font-extrabold text-2xl mt-5">Randevunuz Oluşturuldu!</h2><p className="muted text-sm mt-3">Onay bekliyor.</p><div className="card p-5 text-left text-sm space-y-3 mt-8"><p>{formatDate(receipt.start_time)}</p><p>{formatTime(receipt.start_time)} – {formatTime(receipt.end_time)}</p><p>{receipt.service_name} · {receipt.plate}</p><p>{money(receipt.total_price)}</p></div><button className="btn w-full mt-6" onClick={()=>navigate('appointments')}>Randevularıma Git</button></div></>:null}

{menu?<div className="fixed inset-0 z-40 bg-black/30 flex justify-end" onClick={()=>setMenu(false)}><div className="bg-white w-72 p-5 h-full shadow-xl" onClick={e=>e.stopPropagation()}><div className="flex justify-between mb-6"><b>Menü</b><button onClick={()=>setMenu(false)}><X/></button></div>{[['Ana Sayfa','home'],['Randevu Al','booking'],['Randevularım','appointments'],['Profilim','profile'],['İşletme Paneli','admin']].filter(([,p])=>p!=='admin'||user?.role==='admin').map(([l,p])=><button key={p} className="block w-full text-left py-4 border-b" onClick={()=>{if(p==='booking')begin();else navigate(p);setMenu(false)}}>{l}</button>)}</div></div>:null}
{page==='auth'?<><Header title={authMode==='login'?'Giriş Yap':'Kayıt Ol'} back="home"/><div className="p-5"><form className="card p-5 space-y-4" onSubmit={submitAuth}><h2 className="font-extrabold text-xl">{authMode==='login'?'Hesabınıza giriş yapın':'Yeni hesap oluşturun'}</h2>{authMode==='register'?<><label className="block text-sm">Ad Soyad<input className="field mt-1" required maxLength={100} value={authForm.full_name} onChange={e=>setAuthForm({...authForm,full_name:e.target.value})}/></label><label className="block text-sm">Telefon<input className="field mt-1" type="tel" maxLength={20} value={authForm.phone} onChange={e=>setAuthForm({...authForm,phone:e.target.value})}/></label></>:null}<label className="block text-sm">E-posta<input className="field mt-1" type="email" required maxLength={150} value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/></label><label className="block text-sm">Şifre<input className="field mt-1" type="password" required minLength={8} autoComplete={authMode==='login'?'current-password':'new-password'} value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/></label>{authError?<p className="text-red-600 text-sm">{authError}</p>:null}<button className="btn w-full" disabled={authBusy}>{authBusy?'Bekleyin...':authMode==='login'?'Giriş Yap':'Kayıt Ol'}</button><button type="button" className="text-blue-600 text-sm w-full" disabled={authBusy} onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setAuthError('');}}>{authMode==='login'?'Hesabınız yok mu? Kayıt olun':'Zaten hesabınız var mı? Giriş yapın'}</button></form></div></>:null}
{page==='profile'&&user?<><Header title="Profilim"/><div className="p-5 space-y-4">
<div className="card p-5 space-y-3"><UserRound className="text-blue-600" size={32}/><h2 className="font-bold text-xl">{user.full_name}</h2><p>{user.email}</p>{user.role==='admin'&&<><p className="text-blue-700 font-semibold">Yönetici hesabı</p><button className="btn w-full" onClick={()=>navigate('admin')}>İşletme Paneli</button></>}<p>{user.phone||'Telefon belirtilmedi'}</p></div>
<div className="card p-5 space-y-3"><div className="flex justify-between items-center"><h2 className="font-bold text-lg">Sadakat Puanlarım</h2><button className="text-blue-600 text-sm" disabled={loyaltyBusy} onClick={()=>setRefresh(v=>v+1)}>Yenile</button></div>
{loyaltyBusy?<p>Yükleniyor...</p>:loyaltyError?<p className="text-red-600" role="alert">{loyaltyError}</p>:loyalty&&<><div className="rounded-xl bg-blue-50 p-4"><p className="text-3xl font-bold text-blue-700">{loyalty.balance} Puan</p><p className="text-sm mt-2">{loyalty.balance>=100?'100 puanlık ödül eşiğine ulaştınız.':`Ödüle ${100-loyalty.balance} puan kaldı.`}</p><p className="muted text-xs mt-2">Puan kullanımı henüz aktif değil.</p></div><h3 className="font-bold">Puan Geçmişi</h3>{loyalty.transactions.length===0?<p className="muted text-sm">Henüz puan hareketi yok.</p>:loyalty.transactions.map(t=><div key={t.id} className="flex justify-between gap-2 border-b border-slate-100 py-2 text-sm"><div>{t.description||t.transaction_type}<p className="muted text-xs">{formatDate(t.created_at)}</p></div><b className={t.points>0?'text-green-700':'text-red-600'}>{t.points>0?'+':''}{t.points}</b></div>)}</>}
</div>
<div className="card p-5 space-y-3">
<div className="flex justify-between items-center"><h2 className="font-bold text-lg">Araçlarım</h2><button type="button" className="text-blue-600 font-semibold text-sm" disabled={vehicleBusy} onClick={()=>setShowVehicleForm(v=>!v)}>{showVehicleForm?'Kapat':'+ Araç Ekle'}</button></div>
{showVehicleForm&&<form onSubmit={addVehicle} className="space-y-3">
<label className="block text-sm">Plaka<input className="field mt-1" placeholder="35 ABC 123" required maxLength={20} value={vehicleForm.plate} onChange={e=>setVehicleForm({...vehicleForm,plate:e.target.value.toUpperCase()})}/></label>
<label className="block text-sm">Marka<input className="field mt-1" placeholder="Renault" required maxLength={50} value={vehicleForm.brand} onChange={e=>setVehicleForm({...vehicleForm,brand:e.target.value})}/></label>
<label className="block text-sm">Model<input className="field mt-1" placeholder="Clio" required maxLength={50} value={vehicleForm.model} onChange={e=>setVehicleForm({...vehicleForm,model:e.target.value})}/></label>
<label className="block text-sm">Araç tipi<select className="field mt-1" value={vehicleForm.vehicle_type} onChange={e=>setVehicleForm({...vehicleForm,vehicle_type:e.target.value})}><option>Otomobil</option><option>SUV</option><option>Hafif ticari</option></select></label>
<button type="submit" className="btn w-full" disabled={vehicleBusy}>{vehicleBusy?'Kaydediliyor...':'Aracı Kaydet'}</button></form>}
{vehicleError&&<p className="text-red-600 text-sm" role="alert">{vehicleError}</p>}
{!vehicleError&&vehicles.length===0&&<p className="muted text-sm">Henüz kayıtlı aracınız yok.</p>}
{vehicles.map(v=><div key={v.id} className="card p-4 flex items-center gap-3"><CarFront size={30} className="text-blue-600"/><div><h3 className="font-bold">{v.plate}</h3><p className="text-sm">{v.brand} {v.model}</p><p className="muted text-xs">{v.vehicle_type}</p></div></div>)}
</div><button className="btn-outline w-full" disabled={vehicleBusy} onClick={logout}>Çıkış Yap</button></div></>:null}
{page==='admin'&&user?.role==='admin'?<><Header title="İşletme Paneli" back="profile"/><div className="p-5 space-y-4">
 <div className="flex justify-between items-center"><h2 className="font-bold text-lg">Tüm Randevular</h2><button className="text-blue-600 text-sm" disabled={adminBusy||adminAction!==null} onClick={()=>setRefresh(v=>v+1)}>Yenile</button></div>
 {actionError&&<p className="text-red-600" role="alert">{actionError}</p>}{actionMessage&&<p className="text-green-700" role="status">{actionMessage}</p>}{adminError?<p className="text-red-600" role="alert">{adminError}</p>:adminBusy?<p>Randevular yükleniyor...</p>:<><div className="grid grid-cols-3 gap-2">{[['Toplam',adminRows.length],['Bekleyen',adminRows.filter(a=>a.status==='pending').length],['Tamamlanan',adminRows.filter(a=>a.status==='completed').length]].map(([label,count])=><div key={label} className="card p-3 text-center"><b className="text-xl text-blue-600">{count}</b><p className="text-xs muted">{label}</p></div>)}</div>
 {!adminRows.length?<p className="muted">Henüz randevu yok.</p>:adminRows.map(a=><div key={a.id} className="card p-4 space-y-2 text-sm"><div className="flex justify-between gap-2"><b>{a.full_name}</b><span className="text-xs text-blue-700">#{a.id}</span></div><p>{a.phone||'Telefon belirtilmedi'}</p><p>{formatDate(a.start_time)}</p><p>{formatTime(a.start_time)} – {formatTime(a.end_time)}</p><p>{a.service_name}</p><p>{a.plate} · {a.brand} {a.model}</p><p>{money(a.total_price)}</p><p className="font-semibold text-blue-700">{statuses[a.status]||a.status}</p>{a.notes&&<p className="muted">Not: {a.notes}</p>}<div className="flex flex-wrap gap-2 mt-3">{(a.status==='pending'?[['confirmed','Onayla'],['cancelled','İptal Et']]:a.status==='confirmed'?[['in_progress','İşleme Başla'],['cancelled','İptal Et']]:a.status==='in_progress'?[['completed','Tamamla ve Puan Yükle']]:[]).filter(([status])=>!a.is_reward||status!=='cancelled').map(([status,label])=><button key={status} className={status==='cancelled'?'btn-outline text-red-600':'btn'} disabled={adminAction!==null||adminBusy} onClick={()=>changeStatus(a.id,status)}>{adminAction===a.id?'Bekleyin...':label}</button>)}</div></div>)}</>}
 <p className="muted text-xs">Puanlar yalnızca ücretli hizmet tamamlandığında yüklenir.</p></div></>:null}
{page==='appointments'&&user?<><Header title="Randevularım"/><div className="p-5 space-y-3"><button className="text-blue-600 text-sm" disabled={listBusy||cancelBusy!==null} onClick={()=>setRefresh(v=>v+1)}>Yenile</button>{listError&&<p className="text-red-600" role="alert">{listError}</p>}{listBusy?<p>Randevular yükleniyor...</p>:!appointments.length&&!listError?<p className="muted">Henüz randevunuz yok.</p>:appointments.map(a=><div className="card p-4 space-y-2 text-sm" key={a.id}><b>{formatDate(a.start_time)}</b><p>{formatTime(a.start_time)} – {formatTime(a.end_time)}</p><p>{a.service_name}</p><p>{a.plate} · {a.brand} {a.model}</p><p>{money(a.total_price)}</p><p className="font-semibold text-blue-700">{statuses[a.status]||a.status}</p>{['pending','confirmed'].includes(a.status)&&Date.parse(a.start_time)>Date.now()&&<button className="btn-outline text-red-600" disabled={cancelBusy!==null} onClick={()=>cancelAppointment(a.id)}>{cancelBusy===a.id?'İptal ediliyor...':'İptal Et'}</button>}</div>)}<button className="btn w-full" disabled={cancelBusy!==null} onClick={()=>begin()}>Yeni Randevu Al</button></div></>:null}<Bottom/></div>}
createRoot(document.getElementById('root')).render(<App/>);
