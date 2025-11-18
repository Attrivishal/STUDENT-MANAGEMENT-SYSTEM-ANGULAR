import { Injectable } from '@angular/core';
import { Student } from '../models/student'; // Import from models

@Injectable({ providedIn: 'root' })
export class StudentService {
  students: Student[] = [];
  nextId = 1;

  constructor() {
    this.loadFromLocalStorage();
  }

  addStudent(student: Omit<Student, 'id'>) {
    this.students.push({ id: this.nextId++, ...student });
    this.saveToLocalStorage();
  }

  deleteStudent(id: number) {
    this.students = this.students.filter(s => s.id !== id);
    this.saveToLocalStorage();
  }

  
  updateStudent(updated: Student) {
    const index = this.students.findIndex(s => s.id === updated.id);
    if (index !== -1) {
      this.students[index] = updated;
      this.saveToLocalStorage();
    }
  }

  saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(this.students));
  }

  loadFromLocalStorage() {
    const data = localStorage.getItem('students');
    if (data) {
      this.students = JSON.parse(data);
      this.nextId = this.students.length ? Math.max(...this.students.map(s => s.id)) + 1 : 1;
    }
  }
}
