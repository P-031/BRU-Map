// ตัวเลือกประเภทผู้ใช้ในฟอร์ม register / profile
export const userTypes = ["นักศึกษา", "อาจารย์", "บุคลากร", "บุคคลภายนอก"];

// รายชื่อคณะในมหาวิทยาลัย
export const faculties = [
  "วิทยาศาสตร์",
  "มนุษยศาสตร์และสังคมศาสตร์",
  "ครุศาสตร์",
  "วิทยาการจัดการ",
  "พยาบาลศาสตร์",
  "เทคโนโลยีอุตสาหกรรม",
  "เทคโนโลยีการเกษตร",
];

// นักศึกษา/อาจารย์ ต้องเลือกคณะ — บุคลากร/ภายนอก ไม่ต้อง
export function showFacultyForType(userType: string): boolean {
  return userType === "นักศึกษา" || userType === "อาจารย์";
}

// style ร่วมของ input ในหน้า register / profile
export const formStyles = {
  input: {
    width: "100%",
    boxSizing: "border-box" as const,
    padding: "12px 14px",
    border: "1px solid #e0e0e0",
    borderRadius: "10px",
    fontSize: "15px",
    color: "#333333",
    outline: "none",
    backgroundColor: "#ffffff",
  },
  inputDisabled: {
    width: "100%",
    boxSizing: "border-box" as const,
    padding: "12px 14px",
    border: "1px solid #e0e0e0",
    borderRadius: "10px",
    fontSize: "15px",
    color: "#666666",
    outline: "none",
    backgroundColor: "#f5f5f5",
  },
  label: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
  },
  labelText: {
    fontSize: "14px",
    color: "#000000",
  },
};
