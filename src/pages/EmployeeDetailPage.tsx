import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useGetEmployeeQuery,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} from '../api/employeeApi';
import { useAuth } from '../auth/AuthContext';

// ── Types ─────────────────────────────────────────────────────────────────────
interface EmergencyContact { name: string; phone: string; }

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const fmtSalary = (s?: string | null) =>
  s ? `₹${parseFloat(s).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—';

const STATUS_MAP: Record<string, { label: string; color: string; dot: string; bg: string }> = {
  ACTIVE:     { label: 'Active',     color: '#10B981', dot: '#10B981', bg: 'rgba(16,185,129,0.1)'  },
  ON_LEAVE:   { label: 'On Leave',   color: '#F59E0B', dot: '#F59E0B', bg: 'rgba(245,158,11,0.1)'  },
  TERMINATED: { label: 'Terminated', color: '#EF4444', dot: '#EF4444', bg: 'rgba(239,68,68,0.1)'   },
  INACTIVE:   { label: 'Inactive',   color: '#6B7280', dot: '#6B7280', bg: 'rgba(107,114,128,0.1)' },
};

const TYPE_MAP: Record<string, { label: string; color: string; bg: string }> = {
  FULL_TIME: { label: 'Full‑time', color: '#3B82F6', bg: 'rgba(59,130,246,0.1)'  },
  PART_TIME: { label: 'Part‑time', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)'  },
  CONTRACT:  { label: 'Contract',  color: '#F97316', bg: 'rgba(249,115,22,0.1)'  },
  INTERN:    { label: 'Intern',    color: '#10B981', bg: 'rgba(16,185,129,0.1)'  },
};

const getInitials = (f = '', l = '') => `${f[0] ?? ''}${l[0] ?? ''}`.toUpperCase() || 'NA';

const AVATAR_PALETTES = [
  ['#C7D2FE','#4338CA'],['#BBF7D0','#15803D'],['#FED7AA','#C2410C'],
  ['#FBCFE8','#9D174D'],['#BAE6FD','#0369A1'],['#E9D5FF','#7E22CE'],
];
const getPalette = (code = '') => {
  const n = code.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return AVATAR_PALETTES[n % AVATAR_PALETTES.length];
};

// ── Dummy SVG Avatar ──────────────────────────────────────────────────────────
const AvatarSVG = ({ initials, bg, color, size = 80 }: { initials: string; bg: string; color: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="80" rx="16" fill={bg} />
    <text x="40" y="40" dominantBaseline="central" textAnchor="middle"
      fontFamily="JetBrains Mono, monospace" fontSize="24" fontWeight="600" fill={color} letterSpacing="2">
      {initials}
    </text>
  </svg>
);

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
const DeleteModal = ({ name, onConfirm, onCancel, loading }: {
  name: string; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) => (
  <div style={{
    position:'fixed',inset:0,zIndex:100,
    background:'rgba(0,0,0,0.7)',backdropFilter:'blur(4px)',
    display:'flex',alignItems:'center',justifyContent:'center',
    animation:'fadeIn 150ms ease',
  }}>
    <div style={{
      background:'#131926',border:'1px solid rgba(239,68,68,0.25)',
      borderRadius:16,padding:'28px 28px 24px',width:400,maxWidth:'90vw',
      animation:'slideUp 200ms cubic-bezier(0.34,1.56,0.64,1)',
      boxShadow:'0 24px 64px rgba(0,0,0,0.6)',
    }}>
      {/* Icon */}
      <div style={{
        width:48,height:48,borderRadius:12,background:'rgba(239,68,68,0.1)',
        border:'1px solid rgba(239,68,68,0.2)',display:'flex',
        alignItems:'center',justifyContent:'center',marginBottom:16,
      }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M8 3h6M3 6h16M5 6l1 13h10l1-13" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M9 10v6M13 10v6" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
      <h3 style={{ fontFamily:'Outfit,sans-serif',fontSize:17,fontWeight:600,color:'#F0F4FF',marginBottom:8,letterSpacing:'-0.01em' }}>
        Delete Employee
      </h3>
      <p style={{ fontFamily:'Outfit,sans-serif',fontSize:13.5,color:'#8B95B0',lineHeight:1.6,marginBottom:24 }}>
        Are you sure you want to permanently delete <strong style={{color:'#F0F4FF'}}>{name}</strong>?
        This action cannot be undone.
      </p>
      <div style={{ display:'flex',gap:10 }}>
        <button onClick={onCancel} disabled={loading} style={{
          flex:1,height:40,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',
          borderRadius:9,fontFamily:'Outfit,sans-serif',fontSize:13.5,fontWeight:500,
          color:'#8B95B0',cursor:'pointer',transition:'all 180ms ease',
        }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
        >Cancel</button>
        <button onClick={onConfirm} disabled={loading} style={{
          flex:1,height:40,background:'rgba(239,68,68,0.15)',border:'1px solid rgba(239,68,68,0.3)',
          borderRadius:9,fontFamily:'Outfit,sans-serif',fontSize:13.5,fontWeight:600,
          color:'#FCA5A5',cursor:loading?'not-allowed':'pointer',transition:'all 180ms ease',
          opacity:loading?0.6:1,display:'flex',alignItems:'center',justifyContent:'center',gap:8,
        }}
          onMouseEnter={e => !loading && (e.currentTarget.style.background = 'rgba(239,68,68,0.22)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.15)')}
        >
          {loading
            ? <><div style={{width:14,height:14,border:'2px solid rgba(252,165,165,0.3)',borderTopColor:'#FCA5A5',borderRadius:'50%',animation:'spin 0.65s linear infinite'}}/>Deleting…</>
            : 'Yes, Delete'}
        </button>
      </div>
    </div>
  </div>
);

// ── Edit Drawer ───────────────────────────────────────────────────────────────
const EditDrawer = ({ employee, onClose, onSave, loading }: {
  employee: any; onClose: () => void; onSave: (data: any) => void; loading: boolean;
}) => {
  const [form, setForm] = useState({
    firstName:      employee.firstName      ?? '',
    middleName:     employee.middleName     ?? '',
    lastName:       employee.lastName       ?? '',
    email:          employee.email          ?? '',
    phone:          employee.phone          ?? '',
    dateOfBirth:    employee.dateOfBirth    ?? '',
    dateOfJoining:  employee.dateOfJoining  ?? '',
    department:     employee.department?.name     ?? '',
    employmentType: employee.employmentType ?? 'FULL_TIME',
    status:         employee.status         ?? 'ACTIVE',
    salary:         employee.salary         ?? '',
    address:        employee.address        ?? '',
    emergencyName:  employee.emergencyContact?.name  ?? '',
    emergencyPhone: employee.emergencyContact?.phone ?? '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = () => {
    const { emergencyName, emergencyPhone, ...rest } = form;
    onSave({
      ...rest,
      emergencyContact: emergencyName || emergencyPhone
        ? { name: emergencyName, phone: emergencyPhone }
        : null,
    });
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
      <label style={{ fontFamily:'Outfit,sans-serif',fontSize:11,fontWeight:500,color:'#4E566A',letterSpacing:'0.07em',textTransform:'uppercase' }}>
        {label}
      </label>
      {children}
    </div>
  );

  const inputStyle: React.CSSProperties = {
    height:40,padding:'0 12px',background:'#0E1120',
    border:'1.5px solid rgba(255,255,255,0.08)',borderRadius:9,
    fontFamily:'Outfit,sans-serif',fontSize:13.5,color:'#F0F4FF',
    outline:'none',width:'100%',boxSizing:'border-box',transition:'border-color 180ms ease',
  };

  return (
    <div style={{
      position:'fixed',inset:0,zIndex:90,display:'flex',justifyContent:'flex-end',
    }}>
      {/* Backdrop */}
      <div onClick={onClose} style={{
        position:'absolute',inset:0,background:'rgba(0,0,0,0.5)',backdropFilter:'blur(2px)',
      }}/>
      {/* Panel */}
      <div style={{
        position:'relative',width:480,maxWidth:'95vw',height:'100vh',
        background:'#0E1120',borderLeft:'1px solid rgba(255,255,255,0.08)',
        display:'flex',flexDirection:'column',
        animation:'slideInRight 240ms cubic-bezier(0.4,0,0.2,1)',
        boxShadow:'-8px 0 40px rgba(0,0,0,0.5)',
      }}>
        {/* Header */}
        <div style={{
          padding:'20px 24px',borderBottom:'1px solid rgba(255,255,255,0.06)',
          display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,
        }}>
          <div>
            <p style={{ fontFamily:'JetBrains Mono,monospace',fontSize:10,letterSpacing:'0.1em',color:'#3B82F6',marginBottom:4 }}>EDIT EMPLOYEE</p>
            <h2 style={{ fontFamily:'Outfit,sans-serif',fontSize:17,fontWeight:600,color:'#F0F4FF',letterSpacing:'-0.01em' }}>
              {employee.firstName} {employee.lastName}
            </h2>
          </div>
          <button onClick={onClose} style={{
            width:36,height:36,borderRadius:9,background:'rgba(255,255,255,0.05)',
            border:'1px solid rgba(255,255,255,0.08)',cursor:'pointer',color:'#8B95B0',
            display:'flex',alignItems:'center',justifyContent:'center',
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Scrollable form */}
        <div style={{ flex:1,overflowY:'auto',padding:'20px 24px',display:'flex',flexDirection:'column',gap:16 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Field label="First Name">
              <input style={inputStyle} value={form.firstName} onChange={set('firstName')}
                onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
            </Field>
            <Field label="Last Name">
              <input style={inputStyle} value={form.lastName} onChange={set('lastName')}
                onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
            </Field>
          </div>
          <Field label="Middle Name">
            <input style={inputStyle} value={form.middleName} onChange={set('middleName')} placeholder="Optional"
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>
          <Field label="Email">
            <input style={inputStyle} type="email" value={form.email} onChange={set('email')}
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>
          <Field label="Phone">
            <input style={inputStyle} value={form.phone} onChange={set('phone')}
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Field label="Date of Birth">
              <input style={inputStyle} type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')}
                onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
            </Field>
            <Field label="Date of Joining">
              <input style={inputStyle} type="date" value={form.dateOfJoining} onChange={set('dateOfJoining')}
                onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
            </Field>
          </div>
          <Field label="Department">
            <input style={inputStyle} value={form.department} onChange={set('department')}
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Field label="Employment Type">
              <select style={{...inputStyle,cursor:'pointer',appearance:'none'}} value={form.employmentType} onChange={set('employmentType')}>
                <option value="FULL_TIME">Full‑time</option>
                <option value="PART_TIME">Part‑time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERN">Intern</option>
              </select>
            </Field>
            <Field label="Status">
              <select style={{...inputStyle,cursor:'pointer',appearance:'none'}} value={form.status} onChange={set('status')}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="ON_LEAVE">On Leave</option>
                <option value="TERMINATED">Terminated</option>
              </select>
            </Field>
          </div>
          <Field label="Salary (₹)">
            <input style={inputStyle} type="number" value={form.salary} onChange={set('salary')}
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>
          <Field label="Address">
            <textarea style={{...inputStyle,height:72,padding:'10px 12px',resize:'none',lineHeight:1.5} as React.CSSProperties}
              value={form.address} onChange={set('address')}
              onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
          </Field>

          {/* Emergency Contact section */}
          <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:16,marginTop:4 }}>
            <p style={{ fontFamily:'JetBrains Mono,monospace',fontSize:10,letterSpacing:'0.1em',color:'#4E566A',marginBottom:12 }}>EMERGENCY CONTACT</p>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
              <Field label="Name">
                <input style={inputStyle} value={form.emergencyName} onChange={set('emergencyName')} placeholder="Contact name"
                  onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
              </Field>
              <Field label="Phone">
                <input style={inputStyle} value={form.emergencyPhone} onChange={set('emergencyPhone')} placeholder="Contact phone"
                  onFocus={e => e.target.style.borderColor='#3B82F6'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.08)'}/>
              </Field>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding:'16px 24px',borderTop:'1px solid rgba(255,255,255,0.06)',
          display:'flex',gap:10,flexShrink:0,
        }}>
          <button onClick={onClose} style={{
            flex:1,height:42,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',
            borderRadius:9,fontFamily:'Outfit,sans-serif',fontSize:13.5,fontWeight:500,
            color:'#8B95B0',cursor:'pointer',
          }}>Discard</button>
          <button onClick={handleSave} disabled={loading} style={{
            flex:2,height:42,background:loading?'rgba(59,130,246,0.4)':'#3B82F6',
            border:'none',borderRadius:9,fontFamily:'Outfit,sans-serif',fontSize:13.5,
            fontWeight:600,color:'#fff',cursor:loading?'not-allowed':'pointer',
            transition:'background 180ms ease',display:'flex',alignItems:'center',justifyContent:'center',gap:8,
          }}>
            {loading
              ? <><div style={{width:14,height:14,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%',animation:'spin 0.65s linear infinite'}}/>Saving…</>
              : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Info Row ──────────────────────────────────────────────────────────────────
const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <div style={{ display:'flex',alignItems:'flex-start',gap:12,padding:'12px 0',borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
    <div style={{ width:32,height:32,borderRadius:8,background:'rgba(59,130,246,0.08)',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:1 }}>
      {icon}
    </div>
    <div style={{ flex:1,minWidth:0 }}>
      <p style={{ fontFamily:'Outfit,sans-serif',fontSize:11,color:'#4E566A',letterSpacing:'0.06em',textTransform:'uppercase',marginBottom:3 }}>{label}</p>
      <p style={{ fontFamily:'Outfit,sans-serif',fontSize:13.5,color:'#C4CAD6',fontWeight:500,wordBreak:'break-word' }}>{value || '—'}</p>
    </div>
  </div>
);

// ── Section Card ──────────────────────────────────────────────────────────────
const SectionCard = ({ title, tag, children }: { title: string; tag?: string; children: React.ReactNode }) => (
  <div style={{ background:'#131926',border:'1px solid rgba(255,255,255,0.06)',borderRadius:12,overflow:'hidden',animation:'fadeSlideUp 350ms ease both' }}>
    <div style={{ padding:'14px 20px',borderBottom:'1px solid rgba(255,255,255,0.06)',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
      <h3 style={{ fontFamily:'Outfit,sans-serif',fontSize:13,fontWeight:600,color:'#F0F4FF',letterSpacing:'0.01em' }}>{title}</h3>
      {tag && <span style={{ fontFamily:'JetBrains Mono,monospace',fontSize:10,color:'#3B82F6',background:'rgba(59,130,246,0.1)',padding:'2px 8px',borderRadius:4,letterSpacing:'0.06em' }}>{tag}</span>}
    </div>
    <div style={{ padding:'4px 20px 16px' }}>{children}</div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const EmployeeDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: employee, isLoading, isError } = useGetEmployeeQuery(id!);
  const [updateEmployee, { isLoading: updating }] = useUpdateEmployeeMutation();
  const [deleteEmployee, { isLoading: deleting }] = useDeleteEmployeeMutation();

  const [showEdit, setShowEdit]         = useState(false);
  const [showDelete, setShowDelete]     = useState(false);
  const [toast, setToast]               = useState<{ msg: string; type: 'success'|'error' } | null>(null);

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  const showToast = (msg: string, type: 'success'|'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUpdate = async (formData: any) => {
    try {
      await updateEmployee({ id: employee!.id, ...formData }).unwrap();
      setShowEdit(false);
      showToast('Employee updated successfully');
    } catch {
      showToast('Failed to update employee', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteEmployee(id!).unwrap();
      navigate('/employees');
    } catch {
      setShowDelete(false);
      showToast('Failed to delete employee', 'error');
    }
  };

  // ── States ──────────────────────────────────────────────────────────────────
  if (isLoading) return (
    <div style={{ padding:'28px',display:'flex',flexDirection:'column',gap:20 }}>
      {[200,400,300].map((w,i) => (
        <div key={i} style={{ height:20,width:w,borderRadius:6,background:'linear-gradient(90deg,#131926 0%,#151929 50%,#131926 100%)',backgroundSize:'200% 100%',animation:'shimmer 1.6s ease infinite' }}/>
      ))}
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );

  if (isError || !employee) return (
    <div style={{ padding:28,color:'#EF4444',fontFamily:'JetBrains Mono,monospace',fontSize:13 }}>✕ Failed to load employee</div>
  );

  const status   = STATUS_MAP[employee.status] ?? STATUS_MAP.INACTIVE;
  const empType  = TYPE_MAP[employee.employmentType] ?? { label: employee.employmentType, color:'#8B95B0', bg:'rgba(139,93,176,0.1)' };
  const [avBg, avColor] = getPalette(employee.employeeCode);
  const initials = getInitials(employee.firstName, employee.lastName);
  const fullName = [employee.firstName, employee.middleName, employee.lastName].filter(Boolean).join(' ');

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes fadeIn    { from{opacity:0}             to{opacity:1} }
        @keyframes slideUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideInRight { from{transform:translateX(100%)} to{transform:translateX(0)} }
        @keyframes fadeSlideUp  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin      { to{transform:rotate(360deg)} }
        @keyframes toastIn   { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ padding:'24px 28px',fontFamily:'Outfit,sans-serif',minHeight:'100vh',background:'#0C0F17' }}>

        {/* ── Back + Actions bar ── */}
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24 }}>
          <button onClick={() => navigate('/employees')} style={{
            display:'flex',alignItems:'center',gap:8,background:'none',border:'none',
            cursor:'pointer',color:'#8B95B0',fontFamily:'Outfit,sans-serif',fontSize:13,fontWeight:500,
            padding:'6px 10px',borderRadius:8,transition:'all 180ms ease',
          }}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.05)';e.currentTarget.style.color='#F0F4FF'}}
            onMouseLeave={e=>{e.currentTarget.style.background='none';e.currentTarget.style.color='#8B95B0'}}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Employees
          </button>

          {isAdmin && (
            <div style={{ display:'flex',gap:8 }}>
              <button onClick={() => setShowEdit(true)} style={{
                height:36,padding:'0 16px',background:'rgba(59,130,246,0.1)',
                border:'1px solid rgba(59,130,246,0.25)',borderRadius:9,cursor:'pointer',
                fontFamily:'Outfit,sans-serif',fontSize:13,fontWeight:500,color:'#3B82F6',
                display:'flex',alignItems:'center',gap:7,transition:'all 180ms ease',
              }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(59,130,246,0.18)'}}
                onMouseLeave={e=>{e.currentTarget.style.background='rgba(59,130,246,0.1)'}}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9.5 2.5L11.5 4.5L5 11H3V9L9.5 2.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                </svg>
                Edit
              </button>
              <button onClick={() => setShowDelete(true)} style={{
                height:36,padding:'0 16px',background:'rgba(239,68,68,0.08)',
                border:'1px solid rgba(239,68,68,0.2)',borderRadius:9,cursor:'pointer',
                fontFamily:'Outfit,sans-serif',fontSize:13,fontWeight:500,color:'#FCA5A5',
                display:'flex',alignItems:'center',gap:7,transition:'all 180ms ease',
              }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.15)'}}
                onMouseLeave={e=>{e.currentTarget.style.background='rgba(239,68,68,0.08)'}}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.7 7.5h6.6L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Delete
              </button>
            </div>
          )}
        </div>

        {/* ── Profile Hero ── */}
        <div style={{
          background:'#131926',border:'1px solid rgba(255,255,255,0.06)',borderRadius:14,
          padding:'28px 28px 24px',marginBottom:20,
          display:'flex',alignItems:'flex-start',gap:24,flexWrap:'wrap',
          animation:'fadeSlideUp 300ms ease both',
          position:'relative',overflow:'hidden',
        }}>
          {/* Subtle background glow */}
          <div style={{ position:'absolute',top:-40,left:-40,width:200,height:200,borderRadius:'50%',background:'radial-gradient(circle,rgba(59,130,246,0.06) 0%,transparent 70%)',pointerEvents:'none' }}/>

          {/* Avatar */}
          <div style={{ position:'relative',flexShrink:0 }}>
            {employee.profileImage
              ? <img src={employee.profileImage} alt={fullName} style={{ width:80,height:80,borderRadius:16,objectFit:'cover',border:'2px solid rgba(255,255,255,0.1)' }}/>
              : <AvatarSVG initials={initials} bg={avBg} color={avColor} size={80} />
            }
            {/* Online dot */}
            {employee.status === 'ACTIVE' && (
              <div style={{ position:'absolute',bottom:4,right:4,width:12,height:12,borderRadius:'50%',background:'#10B981',border:'2px solid #131926' }}/>
            )}
          </div>

          {/* Identity */}
          <div style={{ flex:1,minWidth:0 }}>
            <div style={{ display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:6 }}>
              <h1 style={{ fontFamily:'Outfit,sans-serif',fontSize:22,fontWeight:700,color:'#F0F4FF',letterSpacing:'-0.02em',margin:0 }}>
                {fullName}
              </h1>
              <span style={{ fontFamily:'JetBrains Mono,monospace',fontSize:11,color:'#3B82F6',background:'rgba(59,130,246,0.1)',padding:'3px 9px',borderRadius:5,letterSpacing:'0.06em' }}>
                {employee.employeeCode}
              </span>
            </div>
            <p style={{ fontFamily:'Outfit,sans-serif',fontSize:14,color:'#8B95B0',marginBottom:14 }}>
              {employee.department?.name}
            </p>
            <div style={{ display:'flex',alignItems:'center',gap:8,flexWrap:'wrap' }}>
              {/* Status */}
              <span style={{ display:'flex',alignItems:'center',gap:5,height:26,padding:'0 10px',borderRadius:20,background:status.bg,fontFamily:'Outfit,sans-serif',fontSize:12,fontWeight:500,color:status.color }}>
                <span style={{ width:6,height:6,borderRadius:'50%',background:status.dot,display:'inline-block',
                  animation:employee.status==='ACTIVE'?'pulse 2s ease infinite':undefined }}/>
                {status.label}
              </span>
              {/* Type */}
              <span style={{ height:26,padding:'0 10px',borderRadius:20,background:empType.bg,fontFamily:'Outfit,sans-serif',fontSize:12,fontWeight:500,color:empType.color,display:'flex',alignItems:'center' }}>
                {empType.label}
              </span>
            </div>
          </div>

          {/* Salary highlight */}
          <div style={{ textAlign:'right',flexShrink:0 }}>
            <p style={{ fontFamily:'JetBrains Mono,monospace',fontSize:11,color:'#4E566A',letterSpacing:'0.06em',marginBottom:4 }}>ANNUAL SALARY</p>
            <p style={{ fontFamily:'Outfit,sans-serif',fontSize:22,fontWeight:700,color:'#F0F4FF',letterSpacing:'-0.02em' }}>
              {fmtSalary(employee.salary)}
            </p>
          </div>
        </div>

        {/* ── Detail Grid ── */}
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:16 }}>

          {/* Personal Info */}
          <SectionCard title="Personal Information" tag="PERSONAL">
            <InfoRow label="Email" value={employee.email}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="3" width="12" height="8" rx="2" stroke="#3B82F6" strokeWidth="1.2"/><path d="M1 5.5L7 8.5L13 5.5" stroke="#3B82F6" strokeWidth="1.2"/></svg>}/>
            <InfoRow label="Phone" value={employee.phone}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="3" y="1" width="8" height="12" rx="2" stroke="#3B82F6" strokeWidth="1.2"/><circle cx="7" cy="10.5" r="0.8" fill="#3B82F6"/></svg>}/>
            <InfoRow label="Date of Birth" value={fmt(employee.dateOfBirth)}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="3" width="12" height="10" rx="2" stroke="#3B82F6" strokeWidth="1.2"/><path d="M1 6H13M5 1v3M9 1v3" stroke="#3B82F6" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
            <InfoRow label="Address" value={employee.address}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1C4.79 1 3 2.79 3 5c0 3.25 4 8 4 8s4-4.75 4-8c0-2.21-1.79-4-4-4Z" stroke="#3B82F6" strokeWidth="1.2"/><circle cx="7" cy="5" r="1.5" stroke="#3B82F6" strokeWidth="1.2"/></svg>}/>
          </SectionCard>

          {/* Employment Info */}
          <SectionCard title="Employment Details" tag="WORK">
            <InfoRow label="Department" value={employee.department?.name}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="5" width="12" height="8" rx="2" stroke="#3B82F6" strokeWidth="1.2"/><path d="M4 5V3.5C4 2.67 4.67 2 5.5 2h3C9.33 2 10 2.67 10 3.5V5" stroke="#3B82F6" strokeWidth="1.2"/></svg>}/>
            <InfoRow label="Employment Type" value={empType.label}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#3B82F6" strokeWidth="1.2"/><path d="M7 4v3.5L9 9" stroke="#3B82F6" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
            <InfoRow label="Date of Joining" value={fmt(employee.dateOfJoining)}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="3" width="12" height="10" rx="2" stroke="#3B82F6" strokeWidth="1.2"/><path d="M1 6H13M5 1v3M9 1v3" stroke="#3B82F6" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
            <InfoRow label="Employee Since" value={`${Math.floor((Date.now()-new Date(employee.dateOfJoining).getTime())/(1000*60*60*24*365.25))} year(s)`}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1v2M7 11v2M1 7h2M11 7h2" stroke="#3B82F6" strokeWidth="1.2" strokeLinecap="round"/><circle cx="7" cy="7" r="4" stroke="#3B82F6" strokeWidth="1.2"/></svg>}/>
          </SectionCard>

          {/* Emergency Contact */}
          <SectionCard title="Emergency Contact" tag="EMERGENCY">
            {employee.emergencyContact
              ? <>
                  <InfoRow label="Name" value={(employee.emergencyContact as EmergencyContact).name}
                    icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="4" r="2.5" stroke="#F59E0B" strokeWidth="1.2"/><path d="M2 12c0-2.76 2.24-5 5-5s5 2.24 5 5" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
                  <InfoRow label="Phone" value={(employee.emergencyContact as EmergencyContact).phone}
                    icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="3" y="1" width="8" height="12" rx="2" stroke="#F59E0B" strokeWidth="1.2"/><circle cx="7" cy="10.5" r="0.8" fill="#F59E0B"/></svg>}/>
                </>
              : <p style={{ fontFamily:'Outfit,sans-serif',fontSize:13,color:'#4E566A',padding:'12px 0' }}>No emergency contact on file</p>
            }
          </SectionCard>

          {/* System Info */}
          <SectionCard title="System Information" tag="META">
            <InfoRow label="Employee ID" value={<span style={{ fontFamily:'JetBrains Mono,monospace',fontSize:11,color:'#3B82F6',letterSpacing:'0.04em' }}>{employee.id}</span>}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><rect x="1" y="2" width="12" height="10" rx="2" stroke="#8B95B0" strokeWidth="1.2"/><path d="M4 6h6M4 8.5h4" stroke="#8B95B0" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
            <InfoRow label="Created" value={fmt(employee.createdAt)}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#8B95B0" strokeWidth="1.2"/><path d="M7 4v3.5L9.5 9" stroke="#8B95B0" strokeWidth="1.2" strokeLinecap="round"/></svg>}/>
            <InfoRow label="Last Updated" value={fmt(employee.updatedAt)}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7A5 5 0 0 1 12 7" stroke="#8B95B0" strokeWidth="1.2" strokeLinecap="round"/><path d="M12 4v3h-3" stroke="#8B95B0" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}/>
            <InfoRow label="Account Active" value={employee.isActive ? 'Yes' : 'No'}
              icon={<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#8B95B0" strokeWidth="1.2"/><path d="M4.5 7.5L6.5 9.5L9.5 5" stroke="#8B95B0" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>}/>
          </SectionCard>

        </div>
      </div>

      {/* ── Edit Drawer ── */}
      {showEdit && (
        <EditDrawer employee={employee} onClose={() => setShowEdit(false)} onSave={handleUpdate} loading={updating}/>
      )}

      {/* ── Delete Confirm Modal ── */}
      {showDelete && (
        <DeleteModal
          name={fullName}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={deleting}
        />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position:'fixed',bottom:28,right:28,zIndex:200,
          background: toast.type==='success' ? '#131926' : '#1A0A0A',
          border:`1px solid ${toast.type==='success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          borderRadius:10,padding:'12px 16px',
          display:'flex',alignItems:'center',gap:10,
          fontFamily:'Outfit,sans-serif',fontSize:13.5,fontWeight:500,
          color: toast.type==='success' ? '#6EE7B7' : '#FCA5A5',
          boxShadow:'0 8px 24px rgba(0,0,0,0.4)',
          animation:'toastIn 250ms cubic-bezier(0.34,1.56,0.64,1)',
        }}>
          {toast.type==='success'
            ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#10B981" strokeWidth="1.3"/><path d="M5 8.5L7 10.5L11 6" stroke="#10B981" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            : <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="#EF4444" strokeWidth="1.3"/><path d="M8 5v4M8 10.5v.5" stroke="#EF4444" strokeWidth="1.3" strokeLinecap="round"/></svg>
          }
          {toast.msg}
        </div>
      )}

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </>
  );
};

export default EmployeeDetailPage;