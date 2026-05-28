import { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { getGuests, getGuestRingQr, type Guest } from '../api';

const GuestList = () => {
  // ส่วนจัดการ State สำหรับเก็บรายชื่อแขกและสถานะการโหลด QR Code
  const [guests, setGuests] = useState<Guest[]>([]);
  const [qrLoadingRoom, setQrLoadingRoom] = useState<string | null>(null);

  // ฟังก์ชันดึงข้อมูลรายชื่อแขกจาก API (Fetch Guests)
  const loadGuests = async () => {
    try {
      const data = await getGuests();
      setGuests(data);
    } catch (e) {
      console.error(e);
    }
  };

  // ดึงข้อมูลเมื่อโหลดหน้าครั้งแรก และตั้งเวลาดึงข้อมูลใหม่ทุกๆ 10 วินาที (Auto Refresh)
  useEffect(() => {
    const initTimer = setTimeout(() => {
      loadGuests();
    }, 0);
    // Auto-refresh every 10 seconds
    const interval = setInterval(loadGuests, 10000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, []);

  // ฟังก์ชันจัดการเมื่อกดปุ่ม "QR Ring" เพื่อแสดง QR Code สำหรับแขกห้องนั้น (Handle Show QR)
  const handleShowQr = async (guest: Guest) => {
    setQrLoadingRoom(guest.room_number);
    try {
      const data = await getGuestRingQr(guest.room_number);
      window.open(data.qr_url, '_blank');
    } catch (error) {
      console.error(error);
      alert(`เปิด QR ไม่สำเร็จสำหรับห้อง ${guest.room_number}`);
    } finally {
      setQrLoadingRoom(null);
    }
  };

  return (
    <div>
      {/* ส่วนตารางแสดงรายชื่อแขกทั้งหมด (Guest List Table) */}
      <div className="dashboard-panel" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#eef1f6', color: '#091d35', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={28} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#091d35' }}>รายชื่อแขกทั้งหมด</h2>
            <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '14px' }}>รายชื่อผู้เข้าพักและสถานะปัจจุบัน</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', whiteSpace: 'nowrap' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px' }}>ห้องพัก</th>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px' }}>ชื่อ-นามสกุล</th>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px' }}>เบอร์โทร</th>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px' }}>สถานะ</th>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px' }}>วันที่เช็คเอาท์</th>
                <th style={{ padding: '16px', color: '#64748b', fontWeight: 600, fontSize: '13px', textAlign: 'center' }}>QR ลูกค้า</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((guest, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '16px', fontWeight: 700, color: '#091d35' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(9, 29, 53, 0.05)', color: '#091d35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px' }}>
                        {guest.room_number}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontWeight: 600, color: '#475569' }}>{guest.guest_name}</td>
                  <td style={{ padding: '16px', color: '#64748b', fontSize: '14px' }}>{guest.phone_number || '-'}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                      background: guest.status === 'checked-in' ? '#dcfce7' : '#f1f5f9',
                      color: guest.status === 'checked-in' ? '#16a34a' : '#64748b'
                    }}>
                      {guest.status === 'checked-in' ? 'In-house' : guest.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#64748b', fontSize: '14px' }}>{guest.check_out_date}</td>
                  <td style={{ padding: '16px', textAlign: 'center' }}>
                    <button
                      style={{
                        padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
                        border: 'none', background: '#091d35', color: '#c99f47', cursor: 'pointer',
                        opacity: qrLoadingRoom === guest.room_number ? 0.7 : 1, transition: 'all 0.2s',
                        boxShadow: '0 4px 12px rgba(9, 29, 53, 0.15)'
                      }}
                      onMouseEnter={(e) => { if (qrLoadingRoom !== guest.room_number) e.currentTarget.style.transform = 'translateY(-2px)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none' }}
                      onClick={() => handleShowQr(guest)}
                      disabled={qrLoadingRoom === guest.room_number}
                    >
                      {qrLoadingRoom === guest.room_number ? 'กำลังสร้าง...' : 'QR Ring'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GuestList;
