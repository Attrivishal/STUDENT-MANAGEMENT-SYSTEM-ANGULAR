import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Student } from '../../models/student';
import { StudentService } from '../../services/student.service';
import { StudentFormComponent } from '../student-form/student-form.component';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, FormsModule, StudentFormComponent],
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.css']
})
export class StudentListComponent {
  selectedStudent?: Student;
  searchText: string = '';
  selectedCourse: string = 'All';

  constructor(public studentService: StudentService) {}

  editStudent(student: Student) {
    this.selectedStudent = { ...student };
  }

  get courses(): string[] {
    const allCourses = this.studentService.students.map(s => s.courseName || '');
    return Array.from(new Set(allCourses.filter(c => c))); // remove empty
  }

  get filteredStudents() {
    return this.studentService.students.filter(s => {
      const courseName = s.courseName || '';
      const matchesSearch =
        (s.name?.toLowerCase().includes(this.searchText.toLowerCase())) ||
        (courseName.toLowerCase().includes(this.searchText.toLowerCase()));

      const matchesCourse =
        this.selectedCourse === 'All' || courseName === this.selectedCourse;

      return matchesSearch && matchesCourse;
    });
  }
}
