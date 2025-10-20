import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

declare const Chart: any;

// --- CUSTOM HOOKS ---
function useLocalStorageState<T>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
    const [state, setState] = useState<T>(() => {
        try {
            const storedValue = window.localStorage.getItem(key);
            return storedValue ? JSON.parse(storedValue) : defaultValue;
        } catch (error) {
            console.error("Error reading from localStorage", error);
            return defaultValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error("Error writing to localStorage", error);
        }
    }, [key, state]);

    return [state, setState];
}

// --- TYPES ---
type HealthRecord = {
    id: number;
    date: string;
    type: string;
    value: string;
};

type Medication = {
    id: number;
    name: string;
    dosage: string;
    frequency: string;
    time: string;
    active: boolean;
    reminder: boolean;
};

type Appointment = {
    id: number;
    doctor: string;
    specialty: string;
    date: string;
    time: string;
    status: 'Confirmed' | 'Pending' | 'Cancelled';
    reminderEnabled: boolean;
    reminderTime: number; // in minutes
};

type Symptom = {
    id: number;
    date: string;
    symptom: string;
    severity: 1 | 2 | 3 | 4 | 5;
    notes?: string;
};

type Profile = {
    name: string;
    bloodType: string;
    allergies: string;
    emergencyContact: string;
};

type ActiveTab = 'dashboard' | 'records' | 'medications' | 'appointments' | 'symptoms' | 'profile';


// --- SVG ICONS ---
const IconHeart = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>;
const IconPerson = () => <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="currentColor" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;
const IconChart = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.09-4-4L2 16.99z"/></svg>;
const IconMeds = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm4 11h-2v2h-2v-2H8v-2h2v-2h2v2h2v2z"/></svg>;
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>;
const IconAdd = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>;
const IconDelete = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>;
const IconEdit = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83l3.75 3.75l1.83-1.83z"/></svg>;
const IconNotifs = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>;
const IconSearch = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5A6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5S14 7.01 14 9.5S11.99 14 9.5 14z"/></svg>;
const IconSymptom = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a9 9 0 0 0-9 9c0 4.29 2.1 8.8 7.45 11.53c.4.2.85.2 1.25 0C18.9 19.8 21 15.29 21 11a9 9 0 0 0-9-9zm0 3.5a1.5 1.5 0 1 1 0 3a1.5 1.5 0 0 1 0-3zm-3.4 9.6c-.45 0-.8-.35-.8-.8s.35-.8.8-.8h6.7c.45 0 .8.35.8.8s-.35.8-.8.8h-6.7z"/></svg>;
const IconSun = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5s5-2.24 5-5s-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.64 5.64c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41l1.06 1.06c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41L5.64 5.64zm12.72 12.72c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41l1.06 1.06c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-1.06-1.06zm1.06-12.72c.39-.39.39-1.02 0-1.41s-1.02-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0l1.06-1.06zM6.7 18.36c.39-.39.39-1.02 0-1.41s-1.02-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.02 0 1.41s1.02.39 1.41 0l1.06-1.06z"/></svg>;
const IconMoon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M9.37 5.51A7.35 7.35 0 0 0 9.1 7.5c0 4.08 3.32 7.4 7.4 7.4c.68 0 1.35-.09 1.99-.27A7.014 7.014 0 0 1 12 19c-3.86 0-7-3.14-7-7c0-2.93 1.81-5.45 4.37-6.49z"/></svg>;


// --- MOCK DATA ---
const initialHealthRecords: HealthRecord[] = [
    { id: 1, date: "2025-10-15", type: "Blood Pressure", value: "120/80 mmHg" },
    { id: 3, date: "2025-10-14", type: "Weight", value: "72 kg" },
    { id: 2, date: "2025-10-10", type: "Weight", value: "70 kg" },
    { id: 4, date: "2025-10-09", type: "Blood Pressure", value: "125/82 mmHg" },
];
const initialMedications: Medication[] = [
    { id: 1, name: "Vitamin D", dosage: "1000 IU", frequency: "Daily", time: "09:00", active: true, reminder: true },
    { id: 2, name: "Aspirin", dosage: "75mg", frequency: "Daily", time: "20:00", active: true, reminder: false },
];
const initialAppointments: Appointment[] = [
    { id: 1, doctor: "Dr. Sarah Johnson", specialty: "Cardiologist", date: "2025-10-25", time: "10:00", status: "Confirmed", reminderEnabled: true, reminderTime: 30 },
    { id: 2, doctor: "Dr. Michael Chen", specialty: "General Physician", date: "2025-11-02", time: "14:30", status: "Pending", reminderEnabled: false, reminderTime: 30 },
    { id: 3, doctor: "Dr. Emily White", specialty: "Dermatologist", date: "2025-11-10", time: "11:00", status: "Cancelled", reminderEnabled: false, reminderTime: 30 },
];

const frequencyOptions = ['Daily', 'Twice a day', 'Three times a day', 'As needed', 'Weekly', 'Every other day'];
const appointmentReminderOptions = [
    { label: '15 minutes before', value: 15 },
    { label: '30 minutes before', value: 30 },
    { label: '1 hour before', value: 60 },
    { label: '2 hours before', value: 120 },
];

// --- COMPONENTS ---

const TopBar: React.FC<{ profileName: string; theme: 'light' | 'dark'; onToggleTheme: () => void; onProfileClick: () => void; }> = ({ profileName, theme, onToggleTheme, onProfileClick }) => (
    <header className="top-bar">
        <div className="top-bar-title">
            <div className="top-bar-icon-bg"><IconHeart /></div>
            <div className="top-bar-text">
                <h1>HealthTracker</h1>
                <p>Hi, {profileName}! Your Personal Health Assistant</p>
            </div>
        </div>
        <div className="top-bar-actions">
            <button onClick={onToggleTheme} className="icon-btn theme-toggle" aria-label="Toggle theme">{theme === 'light' ? <IconMoon /> : <IconSun />}</button>
            <button onClick={onProfileClick} className="icon-btn profile-btn" aria-label="Open Profile"><IconPerson /></button>
        </div>
    </header>
);

const BottomNav = ({ activeTab, onTabSelected }: { activeTab: ActiveTab; onTabSelected: (tab: ActiveTab) => void; }) => {
    const navItems = [
        { id: 'dashboard', icon: <IconHeart />, label: 'Dashboard' },
        { id: 'records', icon: <IconChart />, label: 'Records' },
        { id: 'symptoms', icon: <IconSymptom />, label: 'Symptoms' },
        { id: 'medications', icon: <IconMeds />, label: 'Medications' },
        { id: 'appointments', icon: <IconCalendar />, label: 'Appointments' },
    ] as const;

    return (
        <nav className="bottom-nav">
            {navItems.map(item => (
                <button
                    key={item.id}
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => onTabSelected(item.id)}
                    aria-label={item.label}
                >
                    {item.icon}
                    {item.label}
                </button>
            ))}
        </nav>
    );
};

const SearchBar = ({ query, setQuery, placeholder }: { query: string, setQuery: (q: string) => void, placeholder: string }) => (
    <div className="search-bar-container">
        <div className="search-icon"><IconSearch /></div>
        <input 
            type="text" 
            className="search-input"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
        />
    </div>
);

const EmptyState: React.FC<{icon: React.ReactNode; title: string; message: string;}> = ({ icon, title, message }) => (
    <div className="empty-state">
        <div className="empty-state-icon">{icon}</div>
        <h3 className="empty-state-title">{title}</h3>
        <p className="empty-state-message">{message}</p>
    </div>
);

const StatCard = ({ icon, iconColor, iconBg, label, value }: { icon: React.ReactNode; iconColor: string; iconBg: string; label: string; value: string; }) => (
    <div className="card stat-card">
        <div className="stat-card-content">
            <div className="stat-icon-bg" style={{ backgroundColor: iconBg }}>
                <div style={{ color: iconColor }}>{icon}</div>
            </div>
            <div>
                <p className="stat-card-text-label">{label}</p>
                <p className="stat-card-text-value">{value}</p>
            </div>
        </div>
    </div>
);

const HealthChart: React.FC<{ records: HealthRecord[]; type: string; title: string; borderColor: string; }> = ({ records, type, title, borderColor }) => {
    const chartRef = useRef<HTMLCanvasElement>(null);
    const chartInstance = useRef<any>(null);

    useEffect(() => {
        if (!chartRef.current) return;

        const filteredData = records
            .filter(r => r.type === type)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        if (filteredData.length < 2) {
             if(chartInstance.current) chartInstance.current.destroy();
            return;
        }

        const labels = filteredData.map(r => r.date);
        let datasets;

        if (type === 'Blood Pressure') {
            datasets = [
                {
                    label: 'Systolic',
                    data: filteredData.map(r => parseInt(r.value.split('/')[0])),
                    borderColor: borderColor,
                    tension: 0.1,
                    fill: false,
                },
                {
                    label: 'Diastolic',
                    data: filteredData.map(r => parseInt(r.value.split('/')[1])),
                    borderColor: '#60A5FA', // A lighter blue
                    tension: 0.1,
                    fill: false,
                }
            ];
        } else {
            datasets = [{
                label: type,
                data: filteredData.map(r => parseFloat(r.value)),
                borderColor: borderColor,
                tension: 0.1,
                fill: false,
            }];
        }
        
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        const ctx = chartRef.current.getContext('2d');
        if (!ctx) return;

        chartInstance.current = new Chart(ctx, {
            type: 'line',
            data: { labels, datasets },
            options: {
                responsive: true,
                plugins: { legend: { display: type === 'Blood Pressure' } },
                scales: {
                    x: { grid: { display: false } },
                    y: { beginAtZero: false }
                }
            },
        });

        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [records, type, borderColor]);
    
    const relevantRecords = records.filter(r => r.type === type);
    if(relevantRecords.length < 2) return null;

    return (
        <div className="card">
            <h3 className="dashboard-card-header">{title}</h3>
            <canvas ref={chartRef}></canvas>
        </div>
    );
};

const MedicationTimeCard: React.FC<{ medication: Medication }> = ({ medication }) => (
    <div className="med-time-card">
        <div className="med-time-card-info">
            <p className="med-time-card-info-name">{medication.name}</p>
            <p className="med-time-card-info-details">{`${medication.dosage} - ${medication.frequency}`}</p>
        </div>
        <div className="med-time-card-time">{medication.time}</div>
    </div>
);

const AppointmentPreviewCard: React.FC<{ appointment: Appointment }> = ({ appointment }) => (
    <div className="appt-preview-card" style={{ opacity: appointment.status === 'Cancelled' ? 0.6 : 1 }}>
        <div className="appt-preview-bar"></div>
        <div className="appt-preview-info">
            <p className="appt-preview-doctor">{appointment.doctor}</p>
            <p className="appt-preview-specialty">{appointment.specialty}</p>
            <p className="appt-preview-datetime">{`${appointment.date} at ${appointment.time}`}</p>
        </div>
    </div>
);

const DashboardScreen = ({ medications, appointments, records }: { medications: Medication[]; appointments: Appointment[]; records: HealthRecord[]; }) => (
    <div className="screen">
        <h2 className="screen-title">Dashboard</h2>
        <div className="stat-cards-container">
            <StatCard
                icon={<IconMeds />}
                iconColor="#2563EB"
                iconBg="#DEEBFF"
                label="Active Meds"
                value={medications.filter(m => m.active).length.toString()}
            />
            <StatCard
                icon={<IconCalendar />}
                iconColor="#10B981"
                iconBg="#D1FAE5"
                label="Appointments"
                value={appointments.filter(a => a.status !== 'Cancelled').length.toString()}
            />
        </div>

        <HealthChart records={records} type="Weight" title="Weight Trend" borderColor="var(--primary-color)" />
        <HealthChart records={records} type="Blood Pressure" title="Blood Pressure Trend" borderColor="var(--primary-color)" />

        <div className="card">
            <div className="dashboard-card-header" style={{ color: "var(--primary-color)" }}><IconNotifs /> Today's Medications</div>
            {medications.filter(m => m.active).slice(0, 3).length > 0 ? medications.filter(m => m.active).slice(0, 3).map(med => <MedicationTimeCard key={med.id} medication={med} />) : <p className="empty-list-message">No medications scheduled for today.</p>}
        </div>
        <div className="card">
            <div className="dashboard-card-header" style={{ color: "var(--green-color)" }}><IconCalendar /> Upcoming Appointments</div>
            {appointments.filter(a => a.status !== 'Cancelled').slice(0, 2).length > 0 ? appointments.filter(a => a.status !== 'Cancelled').slice(0, 2).map(appt => <AppointmentPreviewCard key={appt.id} appointment={appt} />) : <p className="empty-list-message">No upcoming appointments.</p>}
        </div>
    </div>
);

const HealthRecordCard: React.FC<{ record: HealthRecord; previousRecord?: HealthRecord; onDelete: () => void; isEditing: boolean; onSetEditing: () => void; onCancelEdit: () => void; onSaveEdit: (record: HealthRecord) => void; }> = ({ record, previousRecord, onDelete, isEditing, onSetEditing, onCancelEdit, onSaveEdit }) => {
    
    const renderComparison = (current: HealthRecord, previous: HealthRecord) => {
        const extractNumber = (value: string): number | null => {
            const match = value.match(/(\d+(\.\d+)?)/);
            return match ? parseFloat(match[0]) : null;
        };

        const currentValue = extractNumber(current.value);
        const previousValue = extractNumber(previous.value);

        if (currentValue === null || previousValue === null) return null;
        
        const diff = currentValue - previousValue;
        if (diff === 0) return null;

        const isUp = diff > 0;
        const formattedDiff = Math.abs(diff).toFixed(1).replace('.0', '');
        const unitMatch = current.value.match(/[a-zA-Z\/]+/);
        const unit = unitMatch ? ` ${unitMatch[0]}` : '';

        return (
            <span className={`record-comparison ${isUp ? 'up' : 'down'}`}>
                {isUp ? '▲' : '▼'} {formattedDiff}{unit} vs previous
            </span>
        );
    };
    
    if (isEditing) {
        const [type, setType] = useState(record.type);
        const [value, setValue] = useState(record.value);
        const [date, setDate] = useState(record.date);

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if(type && value && date) onSaveEdit({ ...record, type, value, date });
        };

        return (
            <div className="card">
                <form className="add-form" onSubmit={handleSubmit}>
                    <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                    <input className="form-input" placeholder="Type (e.g., Blood Pressure)" value={type} onChange={e => setType(e.target.value)} required />
                    <input className="form-input" placeholder="Value (e.g., 120/80 mmHg)" value={value} onChange={e => setValue(e.target.value)} required />
                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>Cancel</button>
                        <button className="btn btn-primary" type="submit">Save Changes</button>
                    </div>
                </form>
            </div>
        );
    }
    
    return (
        <div className="card item-card">
            <div className="item-card-content">
                <div className="item-card-header" style={{color: 'var(--primary-color)'}}><IconChart /> {record.type}</div>
                <p className="record-value">{record.value}</p>
                {previousRecord && renderComparison(record, previousRecord)}
                <p className="item-card-details">{record.date}</p>
            </div>
            <div className="item-card-actions">
                <button onClick={onSetEditing} className="icon-btn" aria-label="Edit record"><IconEdit /></button>
                <button onClick={onDelete} className="icon-btn" aria-label="Delete record"><IconDelete className="delete-icon" /></button>
            </div>
        </div>
    );
};

const HealthRecordsScreen = ({ records, onAddRecord, onDeleteRecord, onEditRecord }: { records: HealthRecord[]; onAddRecord: (record: Omit<HealthRecord, 'id'>) => void; onDeleteRecord: (id: number) => void; onEditRecord: (record: HealthRecord) => void; }) => {
    const [showAdd, setShowAdd] = useState(false);
    const [type, setType] = useState('');
    const [value, setValue] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (type && value && date) {
            onAddRecord({ type, value, date });
            setType(''); setValue(''); setDate(new Date().toISOString().split('T')[0]);
            setShowAdd(false);
        }
    };
    
    const handleSaveEdit = (record: HealthRecord) => {
        onEditRecord(record);
        setEditingId(null);
    };

    const filteredRecords = records.filter(r =>
        r.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.value.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="screen">
            <div className="screen-header">
                <h2 className="screen-title">Health Records</h2>
                <button className="fab" onClick={() => { setShowAdd(!showAdd); setEditingId(null); }} aria-label="Add health record"><IconAdd /></button>
            </div>
            <SearchBar query={searchQuery} setQuery={setSearchQuery} placeholder="Search by type or value..."/>
            {showAdd && (
                <div className="card">
                    <form className="add-form" onSubmit={handleSubmit}>
                        <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        <input className="form-input" placeholder="Type (e.g., Blood Pressure)" value={type} onChange={e => setType(e.target.value)} required />
                        <input className="form-input" placeholder="Value (e.g., 120/80 mmHg)" value={value} onChange={e => setValue(e.target.value)} required />
                        <button className="btn btn-primary" type="submit">Add Record</button>
                    </form>
                </div>
            )}
            {filteredRecords.length > 0 ? filteredRecords.map(r => {
                const previousRecord = records.find(prev => prev.id !== r.id && prev.type === r.type);
                return <HealthRecordCard key={r.id} record={r} previousRecord={previousRecord} onDelete={() => onDeleteRecord(r.id)} isEditing={editingId === r.id} onSetEditing={() => { setEditingId(r.id); setShowAdd(false); }} onCancelEdit={() => setEditingId(null)} onSaveEdit={handleSaveEdit} />
            }) : <EmptyState icon={<IconChart/>} title="No Health Records" message="Tap the '+' button to add your first health record." />}
        </div>
    );
};

const MedicationCard: React.FC<{ medication: Medication; onToggle: () => void; onDelete: () => void; isEditing: boolean; onSetEditing: () => void; onCancelEdit: () => void; onSaveEdit: (med: Omit<Medication, 'id' | 'active'>) => void; }> = ({ medication, onToggle, onDelete, isEditing, onSetEditing, onCancelEdit, onSaveEdit }) => {
     if (isEditing) {
        const [name, setName] = useState(medication.name);
        const [dosage, setDosage] = useState(medication.dosage);
        const [frequency, setFrequency] = useState(medication.frequency);
        const [time, setTime] = useState(medication.time);
        const [reminder, setReminder] = useState(medication.reminder);

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if(name && dosage && frequency && time) onSaveEdit({ name, dosage, frequency, time, reminder });
        };

        return (
            <div className="card">
                <form className="add-form" onSubmit={handleSubmit}>
                    <input className="form-input" placeholder="Medicine Name" value={name} onChange={e => setName(e.target.value)} required />
                    <input className="form-input" placeholder="Dosage (e.g., 500mg)" value={dosage} onChange={e => setDosage(e.target.value)} required />
                    <select className="form-input" value={frequency} onChange={e => setFrequency(e.target.value)} required>
                        {frequencyOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <input className="form-input" type="time" value={time} onChange={e => setTime(e.target.value)} required />
                    <div className="form-reminder">
                        <label htmlFor={`reminder-edit-${medication.id}`}>Set Reminder</label>
                        <label className="toggle-switch">
                            <input type="checkbox" id={`reminder-edit-${medication.id}`} checked={reminder} onChange={e => setReminder(e.target.checked)}/>
                            <span className="slider"></span>
                        </label>
                    </div>
                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>Cancel</button>
                        <button className="btn btn-primary" type="submit">Save Changes</button>
                    </div>
                </form>
            </div>
        );
    }
    
    return (
        <div className="card item-card" style={{ backgroundColor: medication.active ? 'var(--card-background)' : 'var(--card-background-inactive)' }}>
            <div className="item-card-content">
                <div className="item-card-header" style={{ color: medication.active ? 'var(--primary-color)' : 'var(--text-light)' }}><IconMeds /> {medication.name}</div>
                <p className="item-card-details">{medication.dosage}</p>
                <div className="tag-group">
                    <span className="item-card-details">{medication.frequency}</span>
                    <span className="tag" style={{ backgroundColor: 'var(--primary-lighter)', color: 'var(--primary-color-text)' }}>{medication.time}</span>
                    {medication.reminder && <span className="tag" style={{ backgroundColor: 'var(--primary-lighter)', color: 'var(--primary-color-text)' }}>🔔</span>}
                </div>
            </div>
            <div className="item-card-actions">
                 <button className="toggle-btn" onClick={onToggle} style={{ backgroundColor: medication.active ? 'var(--green-light)' : 'var(--border-color)', color: medication.active ? 'var(--green-dark)' : 'var(--text-light)', }}>{medication.active ? 'Active' : 'Paused'}</button>
                 <button onClick={onSetEditing} className="icon-btn" aria-label="Edit medication"><IconEdit /></button>
                <button onClick={onDelete} className="icon-btn" aria-label="Delete medication"><IconDelete className="delete-icon" /></button>
            </div>
        </div>
    );
};

const MedicationsScreen = ({ medications, onAddMed, onToggleMed, onDeleteMed, onEditMed }: { medications: Medication[]; onAddMed: (med: Omit<Medication, 'id' | 'active'>) => void; onToggleMed: (id: number) => void; onDeleteMed: (id: number) => void; onEditMed: (med: Medication) => void; }) => {
    const [showAdd, setShowAdd] = useState(false);
    const [name, setName] = useState('');
    const [dosage, setDosage] = useState('');
    const [frequency, setFrequency] = useState(frequencyOptions[0]);
    const [time, setTime] = useState('');
    const [reminder, setReminder] = useState(true);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && dosage && frequency && time) {
            onAddMed({ name, dosage, frequency, time, reminder });
            setName(''); setDosage(''); setFrequency(frequencyOptions[0]); setTime(''); setReminder(true);
            setShowAdd(false);
        }
    };
    
    const handleSaveEdit = (med: Omit<Medication, 'id' | 'active'>) => {
        onEditMed({ ...med, id: editingId!, active: medications.find(m => m.id === editingId)?.active || false });
        setEditingId(null);
    };

    const filteredMedications = medications.filter(m => 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.dosage.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="screen">
            <div className="screen-header">
                <h2 className="screen-title">Medications</h2>
                <button className="fab" onClick={() => {setShowAdd(!showAdd); setEditingId(null);}} aria-label="Add medication"><IconAdd /></button>
            </div>
             <SearchBar query={searchQuery} setQuery={setSearchQuery} placeholder="Search by name or dosage..."/>
            {showAdd && (
                <div className="card">
                    <form className="add-form" onSubmit={handleSubmit}>
                        <input className="form-input" placeholder="Medicine Name" value={name} onChange={e => setName(e.target.value)} required />
                        <input className="form-input" placeholder="Dosage (e.g., 500mg)" value={dosage} onChange={e => setDosage(e.target.value)} required />
                        <select className="form-input" value={frequency} onChange={e => setFrequency(e.target.value)} required>
                             {frequencyOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                        <input className="form-input" type="time" value={time} onChange={e => setTime(e.target.value)} required />
                        <div className="form-reminder">
                            <label htmlFor="reminder-add">Set Reminder</label>
                            <label className="toggle-switch">
                                <input type="checkbox" id="reminder-add" checked={reminder} onChange={e => setReminder(e.target.checked)}/>
                                <span className="slider"></span>
                            </label>
                        </div>
                        <button className="btn btn-primary" type="submit">Add Medication</button>
                    </form>
                </div>
            )}
            {filteredMedications.length > 0 ? filteredMedications.map(m => <MedicationCard key={m.id} medication={m} onToggle={() => onToggleMed(m.id)} onDelete={() => onDeleteMed(m.id)} isEditing={editingId === m.id} onSetEditing={() => { setEditingId(m.id); setShowAdd(false); }} onCancelEdit={() => setEditingId(null)} onSaveEdit={handleSaveEdit} />) : <EmptyState icon={<IconMeds />} title="No Medications" message="Tap the '+' button to add your first medication." />}
        </div>
    );
};

const AppointmentCard: React.FC<{ appointment: Appointment; onDelete: () => void; onUpdateStatus: (status: Appointment['status']) => void; isEditing: boolean; onSetEditing: () => void; onCancelEdit: () => void; onSaveEdit: (appt: Omit<Appointment, 'id' | 'status'>) => void; }> = ({ appointment, onDelete, onUpdateStatus, isEditing, onSetEditing, onCancelEdit, onSaveEdit }) => {
    
    if(isEditing) {
        const [doctor, setDoctor] = useState(appointment.doctor);
        const [specialty, setSpecialty] = useState(appointment.specialty);
        const [date, setDate] = useState(appointment.date);
        const [time, setTime] = useState(appointment.time);
        const [reminderEnabled, setReminderEnabled] = useState(appointment.reminderEnabled);
        const [reminderTime, setReminderTime] = useState(appointment.reminderTime);

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            if(doctor && specialty && date && time) onSaveEdit({ doctor, specialty, date, time, reminderEnabled, reminderTime });
        };
        
        return (
            <div className="card">
                <form className="add-form" onSubmit={handleSubmit}>
                    <input className="form-input" placeholder="Doctor Name" value={doctor} onChange={e => setDoctor(e.target.value)} required />
                    <input className="form-input" placeholder="Specialty" value={specialty} onChange={e => setSpecialty(e.target.value)} required />
                    <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                    <input className="form-input" type="time" value={time} onChange={e => setTime(e.target.value)} required />
                     <div className="form-reminder">
                        <label htmlFor={`appt-reminder-edit-${appointment.id}`}>Set Reminder</label>
                        <label className="toggle-switch">
                            <input type="checkbox" id={`appt-reminder-edit-${appointment.id}`} checked={reminderEnabled} onChange={e => setReminderEnabled(e.target.checked)}/>
                            <span className="slider"></span>
                        </label>
                    </div>
                    {reminderEnabled && (
                        <select className="form-input" value={reminderTime} onChange={e => setReminderTime(Number(e.target.value))} required>
                            {appointmentReminderOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    )}
                     <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>Cancel</button>
                        <button className="btn btn-primary" type="submit">Save Changes</button>
                    </div>
                </form>
            </div>
        );
    }
    
    return (
        <div className="card item-card" style={{ opacity: appointment.status === 'Cancelled' ? 0.6 : 1 }}>
            <div className="item-card-content">
                <div className="item-card-header" style={{ color: 'var(--green-color)', textDecoration: appointment.status === 'Cancelled' ? 'line-through' : 'none' }}><IconCalendar /> {appointment.doctor}</div>
                <p className="item-card-details">{appointment.specialty}</p>
                <div className="tag-group">
                    <span className="item-card-details">📅 {appointment.date}</span>
                    <span className="item-card-details">🕐 {appointment.time}</span>
                     {appointment.reminderEnabled && appointment.status !== 'Cancelled' && (
                        <span className="tag reminder-tag">🔔 {appointmentReminderOptions.find(o => o.value === appointment.reminderTime)?.label || `${appointment.reminderTime} min before`}</span>
                    )}
                </div>
                 <select
                    className={`tag status-select status-${appointment.status.toLowerCase()}`}
                    value={appointment.status}
                    onChange={(e) => onUpdateStatus(e.target.value as Appointment['status'])}
                >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                </select>
            </div>
             <div className="item-card-actions">
                <button onClick={onSetEditing} className="icon-btn" aria-label="Edit appointment" disabled={appointment.status === 'Cancelled'}><IconEdit /></button>
                <button onClick={onDelete} className="icon-btn" aria-label="Delete appointment"><IconDelete className="delete-icon" /></button>
            </div>
        </div>
    );
};

const AppointmentsScreen = ({ appointments, onAddAppt, onDeleteAppt, onEditAppt, onUpdateStatus }: { appointments: Appointment[]; onAddAppt: (appt: Omit<Appointment, 'id' | 'status'>) => void; onDeleteAppt: (id: number) => void; onEditAppt: (appt: Omit<Appointment, 'status'>) => void; onUpdateStatus: (id: number, status: Appointment['status']) => void; }) => {
    const [showAdd, setShowAdd] = useState(false);
    const [doctor, setDoctor] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [time, setTime] = useState('');
    const [reminderEnabled, setReminderEnabled] = useState(true);
    const [reminderTime, setReminderTime] = useState(30);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (doctor && specialty && date && time) {
            onAddAppt({ doctor, specialty, date, time, reminderEnabled, reminderTime });
            setDoctor(''); setSpecialty(''); setDate(new Date().toISOString().split('T')[0]); setTime('');
            setReminderEnabled(true); setReminderTime(30);
            setShowAdd(false);
        }
    };
    
    const handleSaveEdit = (appt: Omit<Appointment, 'id' | 'status'>) => {
        onEditAppt({ id: editingId!, ...appt });
        setEditingId(null);
    };

    const filteredAppointments = appointments.filter(a =>
        a.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.specialty.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="screen">
            <div className="screen-header">
                <h2 className="screen-title">Appointments</h2>
                <button className="fab" onClick={() => {setShowAdd(!showAdd); setEditingId(null);}} aria-label="Add appointment"><IconAdd /></button>
            </div>
            <SearchBar query={searchQuery} setQuery={setSearchQuery} placeholder="Search by doctor or specialty..."/>
            {showAdd && (
                <div className="card">
                    <form className="add-form" onSubmit={handleSubmit}>
                        <input className="form-input" placeholder="Doctor Name" value={doctor} onChange={e => setDoctor(e.target.value)} required/>
                        <input className="form-input" placeholder="Specialty" value={specialty} onChange={e => setSpecialty(e.target.value)} required/>
                        <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} required/>
                        <input className="form-input" type="time" value={time} onChange={e => setTime(e.target.value)} required/>
                        <div className="form-reminder">
                            <label htmlFor="appt-reminder-add">Set Reminder</label>
                            <label className="toggle-switch">
                                <input type="checkbox" id="appt-reminder-add" checked={reminderEnabled} onChange={e => setReminderEnabled(e.target.checked)}/>
                                <span className="slider"></span>
                            </label>
                        </div>
                        {reminderEnabled && (
                            <select className="form-input" value={reminderTime} onChange={e => setReminderTime(Number(e.target.value))} required>
                                {appointmentReminderOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>
                        )}
                        <button className="btn btn-primary" type="submit">Book Appointment</button>
                    </form>
                </div>
            )}
            {filteredAppointments.length > 0 ? filteredAppointments.map(a => <AppointmentCard key={a.id} appointment={a} onDelete={() => onDeleteAppt(a.id)} onUpdateStatus={(newStatus) => onUpdateStatus(a.id, newStatus)} isEditing={editingId === a.id} onSetEditing={() => { setEditingId(a.id); setShowAdd(false); }} onCancelEdit={() => setEditingId(null)} onSaveEdit={handleSaveEdit} />) : <EmptyState icon={<IconCalendar />} title="No Appointments" message="Tap the '+' button to book your first appointment." />}
        </div>
    );
};

const SymptomCard: React.FC<{ symptom: Symptom; onDelete: () => void; }> = ({ symptom, onDelete }) => (
    <div className="card item-card">
        <div className="item-card-content">
            <div className="item-card-header" style={{ color: 'var(--yellow-dark)' }}><IconSymptom /> {symptom.symptom}</div>
            <div className="severity-rating">
                {[1, 2, 3, 4, 5].map(s => <span key={s} className={`severity-dot ${s <= symptom.severity ? 'active' : ''}`}></span>)}
            </div>
            {symptom.notes && <p className="item-card-details note">{symptom.notes}</p>}
            <p className="item-card-details">{symptom.date}</p>
        </div>
        <div className="item-card-actions">
            <button onClick={onDelete} className="icon-btn" aria-label="Delete symptom"><IconDelete className="delete-icon" /></button>
        </div>
    </div>
);


const SymptomsScreen: React.FC<{symptoms: Symptom[]; onAddSymptom: (symptom: Omit<Symptom, 'id'>) => void; onDeleteSymptom: (id: number) => void;}> = ({symptoms, onAddSymptom, onDeleteSymptom}) => {
    const [showAdd, setShowAdd] = useState(false);
    const [symptom, setSymptom] = useState('');
    const [severity, setSeverity] = useState<Symptom['severity']>(3);
    const [notes, setNotes] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(symptom && date) {
            onAddSymptom({ symptom, severity, notes, date });
            setSymptom(''); setSeverity(3); setNotes(''); setDate(new Date().toISOString().split('T')[0]);
            setShowAdd(false);
        }
    };
    
    const filteredSymptoms = symptoms.filter(s =>
        s.symptom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.notes?.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    return (
        <div className="screen">
             <div className="screen-header">
                <h2 className="screen-title">Symptoms</h2>
                <button className="fab" onClick={() => {setShowAdd(!showAdd);}} aria-label="Add symptom"><IconAdd /></button>
            </div>
            <SearchBar query={searchQuery} setQuery={setSearchQuery} placeholder="Search by symptom or notes..."/>
            {showAdd && (
                <div className="card">
                    <form className="add-form" onSubmit={handleSubmit}>
                        <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        <input className="form-input" placeholder="Symptom (e.g., Headache)" value={symptom} onChange={e => setSymptom(e.target.value)} required />
                        <div className="form-group">
                            <label>Severity: {severity}</label>
                            <input className="form-slider" type="range" min="1" max="5" value={severity} onChange={e => setSeverity(Number(e.target.value) as Symptom['severity'])} />
                        </div>
                        <textarea className="form-input" placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} />
                        <button className="btn btn-primary" type="submit">Add Symptom</button>
                    </form>
                </div>
            )}
            {filteredSymptoms.length > 0 ? filteredSymptoms.map(s => <SymptomCard key={s.id} symptom={s} onDelete={() => onDeleteSymptom(s.id)} />) : <EmptyState icon={<IconSymptom />} title="No Symptoms Logged" message="Tap the '+' button to log a symptom." />}
        </div>
    );
};

const ProfileScreen: React.FC<{profile: Profile; userEmail: string; onUpdateProfile: (profile: Profile) => void; onLogout: () => void;}> = ({profile, userEmail, onUpdateProfile, onLogout}) => {
    const [name, setName] = useState(profile.name);
    const [bloodType, setBloodType] = useState(profile.bloodType);
    const [allergies, setAllergies] = useState(profile.allergies);
    const [emergencyContact, setEmergencyContact] = useState(profile.emergencyContact);

    useEffect(() => {
        setName(profile.name);
        setBloodType(profile.bloodType);
        setAllergies(profile.allergies);
        setEmergencyContact(profile.emergencyContact);
    }, [profile]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateProfile({ name, bloodType, allergies, emergencyContact });
        alert("Profile saved!");
    };

    return (
        <div className="screen">
            <h2 className="screen-title">Your Profile</h2>
            <div className="card">
                <form className="add-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input className="form-input" value={userEmail} disabled />
                    </div>
                    <div className="form-group">
                        <label>Name</label>
                        <input className="form-input" placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                     <div className="form-group">
                        <label>Blood Type</label>
                        <input className="form-input" placeholder="e.g., A+" value={bloodType} onChange={e => setBloodType(e.target.value)} />
                    </div>
                     <div className="form-group">
                        <label>Allergies</label>
                        <textarea className="form-input" placeholder="e.g., Penicillin, Peanuts" value={allergies} onChange={e => setAllergies(e.target.value)} />
                    </div>
                     <div className="form-group">
                        <label>Emergency Contact</label>
                        <input className="form-input" placeholder="Name and Phone Number" value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} />
                    </div>
                    <button className="btn btn-primary" type="submit">Save Profile</button>
                </form>
            </div>
             <div className="card">
                <button className="btn btn-danger" onClick={onLogout}>Logout</button>
            </div>
        </div>
    );
};

const LoginScreen: React.FC<{ onLogin: (email: string) => void; }> = ({ onLogin }) => {
    const [email, setEmail] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            onLogin(email);
        }
    };

    return (
        <div className="login-screen-container">
            <div className="login-card">
                <div className="top-bar-icon-bg login-icon"><IconHeart /></div>
                <h1>Welcome to HealthTracker</h1>
                <p>Please log in to manage your health.</p>
                <form className="add-form" onSubmit={handleSubmit}>
                    <input 
                        className="form-input" 
                        type="email" 
                        placeholder="Enter your email" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <button className="btn btn-primary" type="submit">Login</button>
                </form>
            </div>
        </div>
    );
};


// --- MAIN APP WRAPPER (POST-LOGIN) ---
const MainApp: React.FC<{ userEmail: string; onLogout: () => void; }> = ({ userEmail, onLogout }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

    const defaultProfile: Profile = { name: userEmail.split('@')[0], bloodType: '', allergies: '', emergencyContact: '' };

    const [healthRecords, setHealthRecords] = useLocalStorageState<HealthRecord[]>(`${userEmail}_healthRecords`, initialHealthRecords.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    const [medications, setMedications] = useLocalStorageState<Medication[]>(`${userEmail}_medications`, initialMedications);
    const [appointments, setAppointments] = useLocalStorageState<Appointment[]>(`${userEmail}_appointments`, initialAppointments);
    const [symptoms, setSymptoms] = useLocalStorageState<Symptom[]>(`${userEmail}_symptoms`, []);
    const [profile, setProfile] = useLocalStorageState<Profile>(`${userEmail}_profile`, defaultProfile);
    const [theme, setTheme] = useLocalStorageState<'light' | 'dark'>('theme', 'light');

    const [medicationReminderTimeouts, setMedicationReminderTimeouts] = useState<{ [key: number]: number }>({});
    const [appointmentReminderTimeouts, setAppointmentReminderTimeouts] = useState<{ [key: number]: number }>({});

    // THEME EFFECT
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);
    
    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    // Reminder Effect Setup
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Medication Reminder Effect
    useEffect(() => {
        const newTimeouts: { [key: number]: number } = {};
        Object.values(medicationReminderTimeouts).forEach(clearTimeout);

        medications.forEach(med => {
            if (med.active && med.reminder) {
                const [hours, minutes] = med.time.split(':').map(Number);
                const now = new Date();
                const reminderDate = new Date();
                reminderDate.setHours(hours, minutes, 0, 0);

                if (reminderDate <= now) {
                    reminderDate.setDate(reminderDate.getDate() + 1);
                }

                const timeoutDuration = reminderDate.getTime() - now.getTime();
                if (timeoutDuration > 0) {
                    const timeoutId = window.setTimeout(() => {
                        if (Notification.permission === 'granted') {
                            new Notification("Medication Reminder", {
                                body: `It's time to take your ${med.name} (${med.dosage}).`,
                                icon: './meds-icon.png'
                            });
                        }
                    }, timeoutDuration);
                    newTimeouts[med.id] = timeoutId;
                }
            }
        });

        setMedicationReminderTimeouts(newTimeouts);

        return () => {
            Object.values(newTimeouts).forEach(clearTimeout);
        };
    }, [medications]);

    // Appointment Reminder Effect
    useEffect(() => {
        const newTimeouts: { [key: number]: number } = {};
        Object.values(appointmentReminderTimeouts).forEach(clearTimeout);

        appointments.forEach(appt => {
            if (appt.status !== 'Cancelled' && appt.reminderEnabled) {
                const [year, month, day] = appt.date.split('-').map(Number);
                const [hours, minutes] = appt.time.split(':').map(Number);
                const apptDate = new Date(year, month - 1, day, hours, minutes);

                const reminderDate = new Date(apptDate.getTime() - appt.reminderTime * 60 * 1000);
                const now = new Date();

                if (reminderDate > now) {
                    const timeoutDuration = reminderDate.getTime() - now.getTime();
                    const timeoutId = window.setTimeout(() => {
                        if (Notification.permission === 'granted') {
                            new Notification("Appointment Reminder", {
                                body: `Your appointment with ${appt.doctor} is at ${appt.time}.`,
                                icon: './calendar-icon.png'
                            });
                        }
                    }, timeoutDuration);
                    newTimeouts[appt.id] = timeoutId;
                }
            }
        });

        setAppointmentReminderTimeouts(newTimeouts);

        return () => {
            Object.values(newTimeouts).forEach(clearTimeout);
        };
    }, [appointments]);


    // Health Records Logic
    const handleAddRecord = (record: Omit<HealthRecord, 'id'>) => {
        setHealthRecords(prev => [{ ...record, id: Date.now() }, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };
    const handleDeleteRecord = (id: number) => {
        setHealthRecords(prev => prev.filter(r => r.id !== id));
    };
    const handleEditRecord = (record: HealthRecord) => {
        setHealthRecords(prev => prev.map(r => r.id === record.id ? record : r).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    };

    // Medications Logic
    const handleAddMed = (med: Omit<Medication, 'id' | 'active'>) => {
        setMedications(prev => [...prev, { ...med, id: Date.now(), active: true }]);
    };
    const handleToggleMed = (id: number) => {
        setMedications(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m));
    };
    const handleDeleteMed = (id: number) => {
        setMedications(prev => prev.filter(m => m.id !== id));
    };
    const handleEditMed = (med: Medication) => {
        setMedications(prev => prev.map(m => m.id === med.id ? med : m));
    };

    // Appointments Logic
    const handleAddAppt = (appt: Omit<Appointment, 'id' | 'status'>) => {
        setAppointments(prev => [...prev, { ...appt, id: Date.now(), status: 'Pending' }]);
    };
    const handleDeleteAppt = (id: number) => {
        setAppointments(prev => prev.filter(a => a.id !== id));
    };
    const handleEditAppt = (appt: Omit<Appointment, 'status'>) => {
        setAppointments(prev => prev.map(a => a.id === appt.id ? { ...a, ...appt } : a));
    };
    const handleUpdateApptStatus = (id: number, status: Appointment['status']) => {
        setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    };

    // Symptom Logic
    const handleAddSymptom = (symptom: Omit<Symptom, 'id'>) => {
        setSymptoms(prev => [{...symptom, id: Date.now() }, ...prev]);
    };
    const handleDeleteSymptom = (id: number) => {
        setSymptoms(prev => prev.filter(s => s.id !== id));
    };

    // Profile Logic
    const handleUpdateProfile = (profile: Profile) => {
        setProfile(profile);
    };

    const renderScreen = () => {
        switch (activeTab) {
            case 'dashboard':
                return <DashboardScreen medications={medications} appointments={appointments} records={healthRecords} />;
            case 'records':
                return <HealthRecordsScreen records={healthRecords} onAddRecord={handleAddRecord} onDeleteRecord={handleDeleteRecord} onEditRecord={handleEditRecord} />;
            case 'medications':
                return <MedicationsScreen medications={medications} onAddMed={handleAddMed} onToggleMed={handleToggleMed} onDeleteMed={handleDeleteMed} onEditMed={handleEditMed} />;
            case 'appointments':
                return <AppointmentsScreen appointments={appointments} onAddAppt={handleAddAppt} onDeleteAppt={handleDeleteAppt} onEditAppt={handleEditAppt} onUpdateStatus={handleUpdateApptStatus} />;
            case 'symptoms':
                return <SymptomsScreen symptoms={symptoms} onAddSymptom={handleAddSymptom} onDeleteSymptom={handleDeleteSymptom} />;
            case 'profile':
                 return <ProfileScreen profile={profile} userEmail={userEmail} onUpdateProfile={handleUpdateProfile} onLogout={onLogout}/>;
            default:
                return <DashboardScreen medications={medications} appointments={appointments} records={healthRecords} />;
        }
    };

    return (
        <div className="app-container">
            <TopBar profileName={profile.name} theme={theme} onToggleTheme={toggleTheme} onProfileClick={() => setActiveTab('profile')} />
            <main className="main-content">
                {renderScreen()}
            </main>
            {activeTab !== 'profile' && <BottomNav activeTab={activeTab} onTabSelected={setActiveTab} />}
        </div>
    );
};


// --- APP (AUTH ROUTER) ---
const App = () => {
    const [currentUser, setCurrentUser] = useLocalStorageState<string | null>('healthtracker_currentUser', null);

    const handleLogin = (email: string) => {
        setCurrentUser(email);
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    if (!currentUser) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return <MainApp userEmail={currentUser} onLogout={handleLogout} />;
};


const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}