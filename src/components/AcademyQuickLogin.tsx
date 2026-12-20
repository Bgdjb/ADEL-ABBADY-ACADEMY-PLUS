import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, KeyRound, Loader2, LogIn, QrCode, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import type { SupabaseClient } from '@supabase/supabase-js';
import jsQR from 'jsqr';

type Student = { id: string; full_name: string | null; email: string | null; grade_level: string | null };

/**
 * 🔑 الدخول السريع بالـQR — المدرس بيعمل كود مرتبط بحساب طالب،
 * والطالب بيمسح الـQR بكاميرا المنصة (أو يكتب الكود والـPIN) فيدخل على طول.
 * الكود بيشتغل مرة واحدة وبينتهي بعد ٥ دقايق (من غير أي تغيير لباسورد الحساب).
 */
export default function AcademyQuickLogin({
  supabase,
  isStaff,
  onMessage,
  onError,
}: {
  supabase: SupabaseClient | null;
  isStaff: boolean;
  onMessage?: (message: string) => void;
  onError?: (message: string) => void;
}) {
  const [tab, setTab] = useState<'scan' | 'code' | 'issue'>(isStaff ? 'issue' : 'scan');
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [targetId, setTargetId] = useState('');
  const [issued, setIssued] = useState<{ token: string; code: string; pin: string; email: string; qr: string; issuedAt: number } | null>(null);
  const [left, setLeft] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopRef = useRef<number | null>(null);
  const stopRef = useRef(false);

  const stopCamera = useCallback(() => {
    stopRef.current = true;
    if (loopRef.current) window.clearTimeout(loopRef.current);
    loopRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  useEffect(() => {
    if (!isStaff || !supabase) return;
    let alive = true;
    (async () => {
      const { data } = await supabase
        .from('academy_profiles')
        .select('id,full_name,grade_level')
        .eq('academy_role', 'student')
        .order('full_name', { ascending: true })
        .limit(200);
      if (alive && Array.isArray(data)) setStudents(data as Student[]);
    })();
    return () => {
      alive = false;
    };
  }, [isStaff, supabase]);

  async function redeem(token: string) {
    if (!supabase) {
      onError?.('الدخول السريع محتاج اتصال بالمنصة.');
      return;
    }
    setBusy(true);
    setNote('');
    try {
      const { data, error } = await supabase.functions.invoke('academy-qr-login', { body: { action: 'redeem', token } });
      if (error || !data?.tokenHash || !data?.email) {
        let payload: any = data;
        const context: any = (error as any)?.context;
        if (!payload && context && typeof context.clone === 'function') {
          try {
            payload = await context.clone().json();
          } catch {
            payload = null;
          }
        }
        setNote(payload?.error || 'الكود مش صالح — اطلب كود جديد من المستر.');
        return;
      }
      const verify = await supabase.auth.verifyOtp({ email: String(data.email), token_hash: String(data.tokenHash), type: 'magiclink' });
      if (verify.error) {
        setNote('تم التحقق من الكود بس الدخول لم يكتمل — جرّب تاني.');
        return;
      }
      setNote('✅ دخلت على الحساب! جارٍ تحميل بياناتك…');
      onMessage?.('تم الدخول السريع بالـQR ✅');
      window.setTimeout(() => window.location.reload(), 900);
    } catch (failure) {
      setNote(failure instanceof Error ? failure.message : 'تعذر الدخول السريع.');
    } finally {
      setBusy(false);
    }
  }

  async function startCamera() {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('المتصفح ده مش بيدعم الكاميرا. استخدم «الكود والـPIN» تحت.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      stopRef.current = false;
      setCameraOn(true);
      scanLoop();
    } catch {
      setCameraError('مش قادرين نفتح الكاميرا — اسمح بالكاميرا من إعدادات المتصفح، أو استخدم الكود والـPIN.');
    }
  }

  function scanLoop() {
    const tick = async () => {
      if (stopRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        loopRef.current = window.setTimeout(tick, 350);
        return;
      }
      let value = '';
      try {
        const Detector = (window as unknown as { BarcodeDetector?: new (options?: { formats?: string[] }) => { detect: (source: CanvasImageSource) => Promise<Array<{ rawValue?: string }>> } }).BarcodeDetector;
        if (Detector) {
          const detector = new Detector({ formats: ['qr_code'] });
          const found = await detector.detect(video);
          value = found[0]?.rawValue || '';
        }
      } catch {
        value = '';
      }
      if (!value) {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d', { willReadFrequently: true });
        if (canvas && context) {
          const width = video.videoWidth || 640;
          const height = video.videoHeight || 480;
          canvas.width = width;
          canvas.height = height;
          context.drawImage(video, 0, 0, width, height);
          const image = context.getImageData(0, 0, width, height);
          const decoded = jsQR(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' });
          value = decoded?.data || '';
        }
      }
      if (value) {
        stopCamera();
        void redeem(value.trim());
        return;
      }
      loopRef.current = window.setTimeout(tick, 380);
    };
    void tick();
  }

  async function issue() {
    if (!supabase) return;
    const student = students.find((row) => row.id === targetId);
    if (!student) {
      setNote('اختار الطالب الأول عشان نعمل له كود دخول سريع.');
      return;
    }
    setBusy(true);
    setNote('');
    try {
      const { data, error } = await supabase.functions.invoke('academy-qr-login', {
        body: { action: 'create', userId: student.id },
      });
      if (error || !data?.token) {
        let payload: any = data;
        const context: any = (error as any)?.context;
        if (!payload && context && typeof context.clone === 'function') {
          try {
            payload = await context.clone().json();
          } catch {
            payload = null;
          }
        }
        setNote(payload?.error || 'تعذر إنشاء الكود.');
        return;
      }
      const QR = await import('qrcode');
      const qr = await QR.toDataURL(String(data.token), { width: 460, margin: 1, color: { dark: '#0b1e3a', light: '#ffffff' } });
      setIssued({ token: String(data.token), code: String(data.code), pin: String(data.pin), email: String(data.email), qr, issuedAt: Date.now() });
      onMessage?.('تم إنشاء كود دخول سريع (مرة واحدة · ٥ دقايق)');
    } catch (failure) {
      setNote(failure instanceof Error ? failure.message : 'تعذر إنشاء الكود.');
    } finally {
      setBusy(false);
    }
  }

  // عدّاد ٥ دقايق: بيوضّح للطالب/المستر إن الكود هيقفل لوحده
  useEffect(() => {
    if (!issued) { setLeft(0); return; }
    const tick = () => setLeft(Math.max(0, Math.ceil((issued.issuedAt + 5 * 60_000 - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [issued]);

  return (
    <div className="quick-login" dir="rtl">
      <div className="quick-login-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'scan'} className={tab === 'scan' ? 'active' : ''} onClick={() => { stopCamera(); setTab('scan'); }}>
          <Camera size={15} /> مسح بالكاميرا
        </button>
        <button type="button" role="tab" aria-selected={tab === 'code'} className={tab === 'code' ? 'active' : ''} onClick={() => { stopCamera(); setTab('code'); }}>
          <KeyRound size={15} /> الكود والـPIN
        </button>
        {isStaff && (
          <button type="button" role="tab" aria-selected={tab === 'issue'} className={tab === 'issue' ? 'active' : ''} onClick={() => { stopCamera(); setTab('issue'); }}>
            <QrCode size={15} /> اعمل كود لطالب
          </button>
        )}
      </div>

      {tab === 'scan' && (
        <div className="quick-login-panel">
          <p className="quick-login-hint"><Sparkles size={14} /> افتح الكاميرا وسيبطها على كود الدخول اللي المستر عمله — الدخول بيحصل لوحده.</p>
          <div className={'quick-login-camera' + (cameraOn ? ' on' : '')}>
            <video ref={videoRef} playsInline muted aria-label="كاميرا مسح الكود" />
            <canvas ref={canvasRef} hidden />
            {!cameraOn && <span className="quick-login-camera-empty"><CameraOff size={30} /><small>الكاميرا مقفولة</small></span>}
          </div>
          <div className="quick-login-actions">
            {!cameraOn ? (
              <button type="button" className="primary" onClick={() => void startCamera()}><Camera size={16} /> افتح الكاميرا وامسح</button>
            ) : (
              <button type="button" className="secondary" onClick={stopCamera}><CameraOff size={16} /> اقفل الكاميرا</button>
            )}
            {busy && <span className="quick-login-busy"><Loader2 size={15} className="img2text-spin" /> بنتحقق من الكود…</span>}
          </div>
          {cameraError && <p className="quick-login-warn">{cameraError}</p>}
        </div>
      )}

      {tab === 'code' && (
        <div className="quick-login-panel">
          <p className="quick-login-hint"><ShieldCheck size={14} /> اكتب الكود والـPIN اللي مع المستر (٨ حروف + ٦ أرقام).</p>
          <div className="quick-login-fields">
            <label>الكود<input dir="ltr" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="ABCD2345" maxLength={12} /></label>
            <label>PIN<input dir="ltr" value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} placeholder="123456" maxLength={6} inputMode="numeric" /></label>
          </div>
          <button type="button" className="primary" disabled={busy || !code.trim() || !pin.trim()} onClick={() => void redeem(`ADEL1:${code.trim()}:${pin.trim()}`)}>
            {busy ? <Loader2 size={16} className="img2text-spin" /> : <LogIn size={16} />} ادخل بالكود
          </button>
        </div>
      )}

      {tab === 'issue' && isStaff && (
        <div className="quick-login-panel">
          <p className="quick-login-hint"><ShieldCheck size={14} /> اختار الطالب → هيطلع لك QR + كود: صالح لمرة واحدة ولمدة ٥ دقايق — ومن غير ما يغيّر باسورد الحساب.</p>
          <div className="quick-login-fields">
            <label>
              الطالب
              <select value={targetId} onChange={(event) => setTargetId(event.target.value)}>
                <option value="">اختار طالب…</option>
                {!students.length && <option value="" disabled>مفيش طلبة ظاهرين — حدّث الصفحة أو سجّل دخولك كمدرس</option>}
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name || student.id.slice(0, 8)}{student.grade_level ? ` — ${student.grade_level}` : ''}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="quick-login-actions">
            <button type="button" className="primary" disabled={busy || !targetId} onClick={() => void issue()}>
              {busy ? <Loader2 size={16} className="img2text-spin" /> : <QrCode size={16} />} اعمل كود دخول
            </button>
            {issued && <button type="button" className="secondary" onClick={() => { setIssued(null); setTargetId(''); }}><RefreshCw size={15} /> كود جديد</button>}
          </div>
          {issued && (
            <div className="quick-login-ticket">
              <img src={issued.qr} alt="QR الدخول السريع" width={200} height={200} loading="lazy" decoding="async" />
              <div className="quick-login-ticket-copy">
                <b dir="ltr">{issued.code} · {issued.pin}</b>
                <small>للحساب: {issued.email}</small>
                <small>{left > 0 ? `مرة واحدة · فاضل ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} ويقفل لوحده` : 'الكود قفل — اطلب كود جديد'} · ومن غير أي تغيير لباسورد الحساب</small>
                <code dir="ltr">{issued.token}</code>
              </div>
            </div>
          )}
        </div>
      )}

      {note && <p className="quick-login-note" role="status">{note}</p>}
    </div>
  );
}
