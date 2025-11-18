import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Student } from '../../models/student';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './student-form.component.html',
  styleUrls: ['./student-form.component.css']
})
export class StudentFormComponent implements OnChanges {
  @Input() editStudent?: Student;

  name = '';
  age: number | null = null;
  courseName = '';

  // Alert variables
  alertMessage = '';
  alertType: 'success' | 'warning' | 'danger' = 'success';
  showAlert = false;

  constructor(public studentService: StudentService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['editStudent'] && this.editStudent) {
      this.name = this.editStudent.name;
      this.age = this.editStudent.age;
      this.courseName = this.editStudent.courseName;
    }
  }

  private showActionAlert(message: string, type: 'success' | 'warning' | 'danger') {
    this.alertMessage = message;
    this.alertType = type;
    this.showAlert = true;
    setTimeout(() => (this.showAlert = false), 3000);
  }

  saveStudent() {
    if (this.name && this.age !== null && this.courseName) {
      const studentData: Omit<Student, 'id'> = {
        name: this.name,
        age: this.age,
        email: '', // not used now
        contactNumber: '',
        profileImage: '',
        courseName: this.courseName,
        courseFees: 0,
        courseTenure: '',
        currentSemester: 0,
        course: '',
        grade: ''
      };

      if (this.editStudent) {
        this.studentService.updateStudent({ id: this.editStudent.id, ...studentData });
        this.showActionAlert('Student updated successfully!', 'warning');
        this.editStudent = undefined;
      } else {
        this.studentService.addStudent(studentData);
        this.showActionAlert('Student added successfully!', 'success');
      }

      // Reset form
      this.name = '';
      this.age = null;
      this.courseName = '';
    }
  }
}
