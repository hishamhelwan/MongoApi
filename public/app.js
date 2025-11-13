const api = "/api";

// ======== Courses ========
async function loadCourses() {
  const res = await fetch(`${api}/courses`);
  const courses = await res.json();
  const list = document.getElementById("coursesList");
  list.innerHTML = "";
  courses.forEach(c => {
    const li = document.createElement("li");
    li.textContent = `${c.title} (${c.code})`;
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = () => editCourse(c);
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.onclick = () => deleteCourse(c._id);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

async function addCourse() {
  const title = document.getElementById("courseTitle").value.trim();
  const code = document.getElementById("courseCode").value.trim();
  if (!title || !code) return alert("Title and code required");
  await fetch(`${api}/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, code })
  });
  document.getElementById("courseTitle").value = "";
  document.getElementById("courseCode").value = "";
  loadCourses();
}

async function editCourse(c) {
  const title = prompt("New title", c.title);
  const code = prompt("New code", c.code);
  if (!title || !code) return;
  await fetch(`${api}/courses/${c._id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, code })
  });
  loadCourses();
}

async function deleteCourse(id) {
  await fetch(`${api}/courses/${id}`, { method: "DELETE" });
  loadCourses();
  loadStudents(); // update student registrations
}

// ======== Students ========
async function loadStudents() {
  const res = await fetch(`${api}/students`);
  const students = await res.json();
  const list = document.getElementById("studentsList");
  list.innerHTML = "";
  students.forEach(s => {
    const li = document.createElement("li");
    const courses = s.registeredCourses.map(rc => rc.title).join(", ");
    li.textContent = `${s.name} - Registered: [${courses}]`;
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = () => editStudent(s);
    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.onclick = () => deleteStudent(s._id);
    const regBtn = document.createElement("button");
    regBtn.textContent = "Register";
    regBtn.onclick = () => openRegister(s._id, s.name);
    li.appendChild(editBtn);
    li.appendChild(delBtn);
    li.appendChild(regBtn);
    list.appendChild(li);
  });
}

async function addStudent() {
  const name = document.getElementById("studentName").value.trim();
  const email = document.getElementById("studentEmail").value.trim();
  if (!name) return alert("Name required");
  await fetch(`${api}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email: email || null })
  });
  document.getElementById("studentName").value = "";
  document.getElementById("studentEmail").value = "";
  loadStudents();
}

async function editStudent(s) {
  const name = prompt("New name", s.name);
  const email = prompt("New email", s.email || "");
  if (!name) return;
  await fetch(`${api}/students/${s._id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email: email || null })
  });
  loadStudents();
}

async function deleteStudent(id) {
  await fetch(`${api}/students/${id}`, { method: "DELETE" });
  loadStudents();
}

// ======== Register (Single Method) ========
function openRegister(studentId, studentName) {
  const panel = document.getElementById("registerPanel");
  panel.classList.remove("hidden");
  document.getElementById("registerStudentName").textContent = `Register ${studentName}`;
  document.getElementById("courseNameInput").value = "";

  const btn = document.getElementById("registerCourseBtn");
  btn.onclick = async () => {
    const courseName = document.getElementById("courseNameInput").value.trim();
    if (!courseName) return alert("Enter course name");

    // تحقق إذا الكورس موجود
    const courses = await (await fetch(`${api}/courses`)).json();
    let course = courses.find(c => c.title.toLowerCase() === courseName.toLowerCase());

    // إنشاء الكورس إذا لم يكن موجود
    if (!course) {
      const res = await fetch(`${api}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: courseName, code: courseName.replace(/\s+/g, "_").toUpperCase() })
      });
      course = await res.json();
    }

    // تسجيل الطالب في الكورس
    await fetch(`${api}/students/${studentId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: course._id })
    });

    panel.classList.add("hidden");
    loadStudents();
    alert(`${studentName} registered in ${course.title}`);
  };
}

// ======== Initialize ========
loadCourses();
loadStudents();
