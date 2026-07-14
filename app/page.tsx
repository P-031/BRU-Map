// ดึง component แผนที่มาใช้
import MapComponent from '@/app/mapcomponents';

// หน้าแรกของเว็บ (/) แสดงแผนที่เต็มจอ
export default function Home() {
  return (  
   // main กว้างเต็มจอ สูงเต็มจอ ไม่มี padding
   <main style={{ width: '100vw', height: '100vh' , padding: '0', margin: '0' }}>
    <MapComponent />
   </main>
  );
}
