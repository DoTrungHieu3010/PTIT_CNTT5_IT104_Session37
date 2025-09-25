import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

export interface Student {
  id: string;
  name: string;
  age: number;
  grade: string;
}

interface StudentsState {
  students: Student[];
  loading: boolean;
  error: string | null;
}

const initialState: StudentsState = {
  students: [],
  loading: false,
  error: null,
};

const API_URL = "http://localhost:8080/students";

export const fetchStudents = createAsyncThunk("students/fetch", async () => {
  const res = await axios.get<Student[]>(API_URL);
  return res.data;
});

export const addStudent = createAsyncThunk(
  "students/add",
  async (student: Omit<Student, "id">) => {
    const res = await axios.post<Student>(API_URL, student);
    return res.data;
  }
);

export const updateStudent = createAsyncThunk(
  "students/update",
  async (student: Student) => {
    const res = await axios.put<Student>(`${API_URL}/${student.id}`, student);
    return res.data;
  }
);

export const deleteStudent = createAsyncThunk(
  "students/delete",
  async (id: string) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

const studentsSlice = createSlice({
  name: "students",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addStudent.fulfilled, (state, action) => {
        const exists = state.students.some(
          (s) => s.name.toLowerCase() === action.payload.name.toLowerCase()
        );
        if (exists) {
          alert("Tên sinh viên đã tồn tại!");
          return;
        }
        state.students.unshift(action.payload);
      })
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
    .addCase(
      fetchStudents.fulfilled,
      (state, action: PayloadAction<Student[]>) => {
        state.loading = false;
        state.students = action.payload;
      }
    )
    .addCase(fetchStudents.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message || "Failed to fetch students";
    })
    .addCase(addStudent.fulfilled, (state, action: PayloadAction<Student>) => {
      state.students.push(action.payload);
    })
    .addCase(
      updateStudent.fulfilled,
      (state, action: PayloadAction<Student>) => {
        const index = state.students.findIndex(
          (s) => s.id === action.payload.id
        );
        if (index !== -1) state.students[index] = action.payload;
      }
    )
    .addCase(deleteStudent.fulfilled, (state, action: PayloadAction<string>) => {
      state.students = state.students.filter((s) => s.id !== action.payload);
    });
},
});

export default studentsSlice.reducer;
