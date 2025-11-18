export interface Student {
  id: number;
  name: string;
  age: number;
  email: string;
  contactNumber: string;
  profileImage?: string;
  courseName: string;
  courseFees: number;
  courseTenure: string;
  currentSemester: number;
  course?: string;  // ✅ optional
  grade?: string;   // ✅ optional
}
