import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Student } from '../models/student';
import { StudentService } from '../services/student.service';
import { Chart, registerables } from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';


// Chart.register(...registerables);
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ FormsModule, CommonModule],
  templateUrl: './dashboard.component.html',
})
  export class DashboardComponent implements OnInit {
    students: Student[] = [];

    totalStudents: number = 0;
    totalCourses: number = 0;
    totalSemesters: number = 0;

    previewImg: string | null = null;

    private courseChart: Chart | null = null;

    constructor(private studentService: StudentService) {}

    ngOnInit(): void {
      this.students = this.studentService.students;
      this.updateStats();
      this.renderCourseChart();
    }

    openAddStudentModal(): void {
      const modalEl = document.getElementById('addStudentModal');
      if (modalEl) {
        const modal = new (window as any).bootstrap.Modal(modalEl);
        modal.show();
      }
    }

    previewImage(event: any): void {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          this.previewImg = reader.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        this.previewImg = null;
      }
    }

  onAddStudent(form: any, fileInput?: any): void {
    if (!form.valid) return;

    let profileImage = '';
    if (fileInput?.files && fileInput.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        profileImage = reader.result as string;
        this.addStudentToService(form, profileImage);
        form.reset();
        fileInput.value = '';
        this.previewImg = null;
      };
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      this.addStudentToService(form, '');
      form.reset();
      this.previewImg = null;
    }
  }

  private addStudentToService(form: any, profileImage: string): void {
    const newStudent: Omit<Student, 'id'> = {
      name: form.value.name,
      age: form.value.age,
      email: form.value.email,
      contactNumber: form.value.contact,
      profileImage,
      courseName: form.value.courseName,
      courseFees: form.value.courseFees,
      courseTenure: form.value.courseTenure,
      currentSemester: form.value.currentSemester,
      course: form.value.courseName,
      grade: form.value.grade || '',
    };

    this.studentService.addStudent(newStudent);
    this.students = this.studentService.students;
    this.updateStats();
    this.renderCourseChart();
  }

  deleteStudent(id: number): void {
    this.studentService.deleteStudent(id);
    this.students = this.studentService.students;
    this.updateStats();
    this.renderCourseChart();
  }

  private updateStats(): void {
    this.totalStudents = this.students.length;
    this.totalCourses = new Set(this.students.map((s) => s.courseName)).size;
    this.totalSemesters = new Set(this.students.map((s) => s.currentSemester)).size;
  }

  private renderCourseChart(): void {
    const courseCounts: Record<string, number> = {};
    this.students.forEach((s) => {
      if (s.courseName) {
        courseCounts[s.courseName] = (courseCounts[s.courseName] || 0) + 1;
      }
    });

    const ctx = document.getElementById('courseChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.courseChart) this.courseChart.destroy();

    this.courseChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(courseCounts),
        datasets: [
          {
            label: 'Students per Course',
            data: Object.values(courseCounts),
            backgroundColor: ['#4CAF50', '#2196F3', '#FFC107', '#FF5722', '#9C27B0'],
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
        },
      },
    });
  }

  getAverageGrade(courseName: string): string {
    const studentsInCourse = this.students.filter(
      (s) => s.courseName === courseName && s.grade
    );
    if (!studentsInCourse.length) return '-';

    const gradePoints: Record<string, number> = { A: 4, B: 3, C: 2, D: 1, F: 0 };
    const totalPoints = studentsInCourse.reduce(
      (sum: number, s: Student) => sum + (gradePoints[s.grade!.toUpperCase()] || 0),
      0
    );
    const avgPoints = totalPoints / studentsInCourse.length;

    if (avgPoints >= 3.5) return 'A';
    if (avgPoints >= 2.5) return 'B';
    if (avgPoints >= 1.5) return 'C';
    if (avgPoints >= 1) return 'D';
    return 'F';
  }

  // export dashboard to PDF
  exportPDF(): void {
    const data = document.getElementById('exportArea'); // Make sure your container has id="exportArea"
    if (data) {
      html2canvas(data, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('students-dashboard.pdf');
      });
    }
  }
  // Export dashboard data to Excel
exportExcel(): void {
  if (!this.students.length) return;

  // Prepare worksheet data
  const worksheetData = this.students.map(s => ({
    Name: s.name,
    Age: s.age,
    Email: s.email,
    Contact: s.contactNumber,
    Course: s.courseName,
    Fees: s.courseFees,
    Tenure: s.courseTenure,
    Semester: s.currentSemester,
    Grade: s.grade || '-'
  }));

  // Create worksheet and workbook
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(worksheetData);
  const wb: XLSX.WorkBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');

  // Generate Excel file
  const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const data: Blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
  saveAs(data, 'students-dashboard.xlsx');
}

}

