const api = "/api";

async function loadCourses() {
  const res = await fetch(`${api}/courses`);
  const list = await res.json();
  const ul = document.getElementById("coursesList");
  ul.innerHTML = "";
  list.forEach(c => {
    const li = document.createElement("li");
    li.textContent = `${c.title} (${c.code})`;
    ul.appendChild(li);
  });
}

async function loadStudents() {
  const res = await fetch(`${api}/students`);
  const list = await res.json();
  const ul = document.getElementById("studentsList");
  ul.innerHTML = "";
  list.forEach(s => {
    const li = document.createElement("li");
    li.textContent = `${s.name} - ${s.email || "بدون بريد"}`;
    ul.appendChild(li);
  });
}

async function addCourse() {
  const title = document.getElementById("courseTitle").value;
  const code = document.getElementById("courseCode").value;
  if (!title || !code) return alert("أدخل اسم ورمز الدورة");
  await fetch(`${api}/courses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, code })
  });
  loadCourses();
}

async function addStudent() {
  const name = document.getElementById("studentName").value;
  const email = document.getElementById("studentEmail").value;
  if (!name) return alert("أدخل اسم الطالب");
  await fetch(`${api}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email })
  });
  loadStudents();
}

async function seedDemo() {
  await fetch(`${api}/seed`, { method: "POST" });
  loadCourses();
  loadStudents();
}

loadCourses();
loadStudents();
