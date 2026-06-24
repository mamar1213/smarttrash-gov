export default function Dashboard() {
    return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'white', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: 32, textAlign: 'center' }}>
                <h1 style={{ fontSize: 24, fontWeight: 'bold', color: '#15803d' }}>SmartTrash Gov</h1>
                <p style={{ color: '#6b7280', marginTop: 8 }}>Laravel + Inertia.js + React siap digunakan.</p>
            </div>
        </div>
    );
}
