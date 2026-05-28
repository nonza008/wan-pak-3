import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ConciergeBell } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase'; // ตรวจสอบ Path ให้ตรงกับของคุณ
import '../index.css';

const SignUp = () => {
  // ปรับข้อมูลให้ตรงกับฐานข้อมูลหลัก (ใช้ name แทนการแยกชื่อ-นามสกุล)
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    role: 'Room Service' // ตั้งค่าเริ่มต้นให้ตรงกับระบบหลัก
  });
  const navigate = useNavigate();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      // บันทึกข้อมูลลง Firestore โดยใช้โครงสร้างฟิลด์เดียวกันกับระบบหลัก
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: 'active', // เพิ่มสถานะเริ่มต้นให้กับบัญชีพนักงาน
        createdAt: new Date()
      });

      alert('สมัครสมาชิกสำเร็จ!');
      navigate('/'); // เปลี่ยนหน้าไปที่หน้าหลักหลังสมัครเสร็จ
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาดในการสมัครสมาชิก');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', minHeight: '100vh', backgroundColor: '#ffffff' }}>
      {/* Left Side - Image Background */}
      <div style={{ flex: 1.2, position: 'relative' }} className="auth-image-side">
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(135deg, rgba(9, 29, 53, 0.85) 0%, rgba(9, 29, 53, 0.4) 100%), url("/bg-hotel.png")',
          backgroundSize: 'cover', backgroundPosition: 'center',
          display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px'
        }}>
          <h1 style={{ color: 'white', fontSize: '3rem', fontFamily: "'Playfair Display', serif", fontWeight: 700, margin: '0 0 16px 0', lineHeight: 1.2 }}>
            Join the Era of<br/>Smart Hospitality
          </h1>
        </div>
      </div>

      {/* Right Side - Form */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px 24px', backgroundColor: '#f8fafc' }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{ color: '#091d35', fontSize: '1.8rem', fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>สร้างบัญชีใหม่</h1>
          </div>

          <form onSubmit={handleSignUp}>
            {/* รวมช่อง ชื่อ-นามสกุล เป็นช่องเดียวตามระบบหลัก */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600 }}>ชื่อ-นามสกุล พนักงาน</label>
              <input 
                type="text" 
                placeholder="เช่น สมชาย ใจดี"
                onChange={(e) => setFormData({...formData, name: e.target.value})} 
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '8px' }} 
                required 
              />
            </div>

            {/* ปรับแก้ตำแหน่ง (Role) ให้ตรงกับระบบหลัก (สอดคล้องกับหน้า AddStaffForm) */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600 }}>ตำแหน่ง (Role)</label>
              <select 
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})} 
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '8px', backgroundColor: 'white' }}
              >
                <option value="Room Service">Room Service</option>
                <option value="Front Desk">Front Desk</option>
                <option value="แม่บ้าน (Housekeeping)">แม่บ้าน (Housekeeping)</option>
                <option value="ช่างเทคนิค (Maintenance)">ช่างเทคนิค (Maintenance)</option>
                <option value="รปภ. (Security)">รปภ. (Security)</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600 }}>อีเมล</label>
              <input type="email" onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '8px' }} required />
            </div>
            
            <div style={{ marginBottom: '32px' }}>
              <label style={{ fontSize: '14px', fontWeight: 600 }}>รหัสผ่าน</label>
              <input type="password" onChange={(e) => setFormData({...formData, password: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '8px' }} required />
            </div>

            <button type="submit" style={{ width: '100%', background: '#c99f47', color: '#091d35', padding: '16px', borderRadius: '12px', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              สมัครสมาชิก
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;