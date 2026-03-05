import { Employee } from '../types/Employee';
import { useNavigate } from 'react-router-dom';
import "../css/EmployeeList.css"


const getInitials = (first: string, last: string) =>
    `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
    ACTIVE: { label: 'Active', color: '#0D9467', dot: '#10B981' },
    ON_LEAVE: { label: 'On Leave', color: '#92670D', dot: '#F59E0B' },
    TERMINATED: { label: 'Terminated', color: '#9B1C1C', dot: '#EF4444' },
    INACTIVE: { label: 'Inactive', color: '#475569', dot: '#94A3B8' },
};

const TYPE_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
    FULL_TIME: { label: 'Full‑time', bg: '#EFF6FF', text: '#1D4ED8' },
    PART_TIME: { label: 'Part‑time', bg: '#F5F3FF', text: '#6D28D9' },
    CONTRACT: { label: 'Contract', bg: '#FFF7ED', text: '#C2410C' },
    INTERN: { label: 'Intern', bg: '#F0FDF4', text: '#15803D' },
};

const AVATAR_PALETTES = [
    ['#C7D2FE', '#4338CA'], ['#BBF7D0', '#15803D'],
    ['#FED7AA', '#C2410C'], ['#FBCFE8', '#9D174D'],
    ['#BAE6FD', '#0369A1'], ['#E9D5FF', '#7E22CE'],
];

const getAvatarPalette = (code: string) => {
    const n = code.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return AVATAR_PALETTES[n % AVATAR_PALETTES.length];
};

const EmployeeCard = ({ employee }: { employee: Employee }) => {
    const navigate = useNavigate();
    const status = STATUS_CONFIG[employee.status] ?? STATUS_CONFIG.INACTIVE;
    const empType = TYPE_CONFIG[employee.employmentType] ?? { label: employee.employmentType, bg: '#F1F5F9', text: '#475569' };
    const [avatarBg, avatarText] = getAvatarPalette(employee.employeeCode);
    const initials = getInitials(employee.firstName, employee.lastName);

    return (


        <div className="ec-card" onClick={() => navigate(`/employees/${employee.id}`)}>

            <div className="ec-header">
                <div
                    className="ec-avatar"
                    style={{ background: avatarBg, color: avatarText }}
                >
                    {initials}
                </div>

                <div className="ec-identity">
                    <p className="ec-name">{employee.firstName} {employee.lastName}</p>
                    <span className="ec-code">{employee.employeeCode}</span>
                </div>

                <div
                    className="ec-status-badge"
                    style={{
                        '--badge-color': status.color,
                        '--dot-color': status.dot,
                    } as React.CSSProperties}
                >
                    <span className="ec-status-dot" />
                    {status.label}
                </div>
            </div>

            <div className="ec-divider" />

            <div className="ec-meta">
                <div className="ec-row">
                    <span className="ec-row-icon">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <rect x="1" y="3" width="12" height="9" rx="2" stroke="currentColor" strokeWidth="1.3" />
                            <path d="M1 6H13" stroke="currentColor" strokeWidth="1.3" />
                            <path d="M5 1V4M9 1V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                    </span>
                    <span className="ec-row-label">Department</span>
                    <span className="ec-row-value">{employee?.department?.name}</span>
                </div>

                <div className="ec-row">
                    <span className="ec-row-icon">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <circle cx="7" cy="4.5" r="2.5" stroke="currentColor" strokeWidth="1.3" />
                            <path d="M2 12c0-2.761 2.239-5 5-5s5 2.239 5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                    </span>
                    <span className="ec-row-label">Email</span>
                    <span className="ec-row-value" title={employee.email}>{employee.email}</span>
                </div>
            </div>
            <div className="ec-footer">
                <span
                    className="ec-type-chip"
                    style={{ background: empType.bg, color: empType.text }}
                >
                    {empType.label}
                </span>
                <span className="ec-join-date">Joined {formatDate(employee.dateOfJoining)}</span>
                <svg className="ec-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7H11M8 4L11 7L8 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </div>

        </div>
    );
};

export default EmployeeCard;