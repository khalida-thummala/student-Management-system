import express from "express";
import fs from "fs";

const app = express();
const PORT = 3000;

// Middleware to parse JSON body
app.use(express.json());

// Helper function to read DB
const readDB = () => {
  const data = fs.readFileSync("db.json", "utf-8");
  return JSON.parse(data);
};

// Helper function to write DB
const writeDB = (data) => {
  fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
};

/* ---------------- GET ALL STUDENTS ---------------- */
app.get("/students", (req, res) => {
  const db = readDB();
  res.status(200).json(db.students);
});

/* ---------------- ADD NEW STUDENT ---------------- */
app.post("/students", (req, res) => {
  const { name, course, year } = req.body;

  if (!name || !course || !year) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const db = readDB();

  const newStudent = {
    id: Date.now(),
    name,
    course,
    year
  };

  db.students.push(newStudent);
  writeDB(db);

  res.status(201).json({
    message: "Student added successfully",
    student: newStudent
  });
});

/* ---------------- UPDATE STUDENT ---------------- */
app.put("/students", (req, res) => {
  const { id, name, course, year } = req.body;
  const db = readDB();

  const studentIndex = db.students.findIndex(
    (s) => s.id === Number(id)
  );

  if (studentIndex === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  db.students[studentIndex] = {
    ...db.students[studentIndex],
    name: name ?? db.students[studentIndex].name,
    course: course ?? db.students[studentIndex].course,
    year: year ?? db.students[studentIndex].year
  };

  writeDB(db);

  res.status(200).json({
    message: "Student updated successfully",
    student: db.students[studentIndex]
  });
});

/* ---------------- DELETE STUDENT ---------------- */
app.delete("/students/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const studentIndex = db.students.findIndex(
    (s) => s.id === Number(id)
  );

  if (studentIndex === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  const deletedStudent = db.students.splice(studentIndex, 1);
  writeDB(db);

  res.status(200).json({
    message: "Student deleted successfully",
    student: deletedStudent[0]
  });
});

/* ---------------- SERVER START ---------------- */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
