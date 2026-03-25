
class Student {
  constructor(name, roll, cls, cgpa) {
    this.name = name;
    this.roll = parseInt(roll);
    this.class = cls;
    this.cgpa = parseFloat(cgpa);
  }
}

class StudentBST {
  constructor() {
    this.root = null;
  }

  insert(student) {
    const newNode = { student, left: null, right: null };
    if (!this.root) {
      this.root = newNode;
      return;
    }
    let current = this.root;
    while (true) {
      if (student.roll < current.student.roll) {
        if (!current.left) {
          current.left = newNode;
          return;
        }
        current = current.left;
      } else if (student.roll > current.student.roll) {
        if (!current.right) {
          current.right = newNode;
          return;
        }
        current = current.right;
      } else {
        current.student = student; // update if same roll
        return;
      }
    }
  }

  delete(roll) {
    function removeNode(node, roll) {
      if (!node) return null;
      if (roll < node.student.roll) {
        node.left = removeNode(node.left, roll);
        return node;
      } else if (roll > node.student.roll) {
        node.right = removeNode(node.right, roll);
        return node;
      } else {
        if (!node.left && !node.right) return null;
        if (!node.left) return node.right;
        if (!node.right) return node.left;
        let minRight = node.right;
        while (minRight.left) minRight = minRight.left;
        node.student = minRight.student;
        node.right = removeNode(node.right, minRight.student.roll);
        return node;
      }
    }
    this.root = removeNode(this.root, roll);
  }

  search(value) {
    const result = [];
    function dfs(node) {
      if (!node) return;
      if (
        node.student.name.toLowerCase() === value.toLowerCase() ||
        node.student.roll == value
      ) {
        result.push(node.student);
      }
      dfs(node.left);
      dfs(node.right);
    }
    dfs(this.root);
    return result;
  }

  inorder(node, list) {
    if (node) {
      this.inorder(node.left, list);
      list.push(node.student);
      this.inorder(node.right, list);
    }
  }

  getAllStudentsSortedByCGPA() {
    const all = [];
    this.inorder(this.root, all);
    return all.sort((a, b) => b.cgpa - a.cgpa);
  }
}

const bst = new StudentBST();

function loadFromLocalStorage() {
  const data = localStorage.getItem("students");
  if (data) {
    const students = JSON.parse(data);
    for (let s of students) {
      bst.insert(new Student(s.name, s.roll, s.class, s.cgpa));
    }
  }
}

function saveToLocalStorage() {
  const students = [];
  function inorderSave(node) {
    if (node) {
      inorderSave(node.left);
      students.push(node.student);
      inorderSave(node.right);
    }
  }
  inorderSave(bst.root);
  localStorage.setItem("students", JSON.stringify(students));
}

function showMessage(message, type = 'success') {
  const box = document.getElementById("messageBox");
  box.innerText = message;
  box.className = type === 'success' ? 'glow-success' : 'glow-error';
  box.style.opacity = "1";
  setTimeout(() => {
    box.style.opacity = "0";
  }, 2500);
}

let editingRoll = null;

function addOrEditStudent() {
  const name = document.getElementById("name").value;
  const roll = parseInt(document.getElementById("roll").value);
  const cls = document.getElementById("class").value;
  const cgpa = parseFloat(document.getElementById("cgpa").value);

  if (!name || !roll || !cls || isNaN(cgpa)) {
    showMessage("⚠️ Please fill all fields!", 'error');
    return;
  }

  const student = new Student(name, roll, cls, cgpa);
  if (editingRoll !== null && editingRoll === roll) {
    bst.insert(student);
    showMessage("✅ Student updated successfully!");
    editingRoll = null;
    document.getElementById("roll").disabled = false;
    document.getElementById("submitBtn").innerText = "➕ Add Student";
  } else {
    bst.insert(student);
    showMessage("✅ Student added successfully!");
  }

  saveToLocalStorage();
  clearForm();
  displayStudents();
}

function clearForm() {
  document.getElementById("name").value = '';
  document.getElementById("roll").value = '';
  document.getElementById("class").value = '';
  document.getElementById("cgpa").value = '';
}

function editStudent(roll) {
  const results = bst.search(roll);
  if (results.length > 0) {
    const student = results[0];
    document.getElementById("name").value = student.name;
    document.getElementById("roll").value = student.roll;
    document.getElementById("class").value = student.class;
    document.getElementById("cgpa").value = student.cgpa;
    document.getElementById("roll").disabled = true;
    document.getElementById("submitBtn").innerText = "✏️ Update Student";
    editingRoll = student.roll;
  }
}

function deleteStudent(roll) {
  if (confirm("Are you sure to delete this student?")) {
    bst.delete(roll);
    saveToLocalStorage();
    displayStudents();
    showMessage("🗑️ Student deleted successfully!");
  }
}

function searchStudent() {
  const input = document.getElementById("searchInput").value.trim();
  const results = bst.search(input);
  const resultDiv = document.getElementById("searchResult");
  if (results.length === 0) {
    resultDiv.innerHTML = "<p>No student found.</p>";
    showMessage("❌ No student found!", 'error');
  } else {
    resultDiv.innerHTML = generateTable(results);
  }
}

function displayStudents() {
  const students = bst.getAllStudentsSortedByCGPA();
  document.getElementById("allStudents").innerHTML = generateTable(students);
}

function generateTable(students) {
  let html = "<table><tr><th>Name</th><th>Roll</th><th>Class</th><th>CGPA</th><th>Action</th></tr>";
  for (let s of students) {
    html += `<tr>
      <td>${s.name}</td>
      <td>${s.roll}</td>
      <td>${s.class}</td>
      <td>${s.cgpa}</td>
      <td>
        <button onclick="editStudent(${s.roll})">✏️</button>
        <button onclick="deleteStudent(${s.roll})">🗑️</button>
      </td>
    </tr>`;
  }
  html += "</table>";
  return html;
}

loadFromLocalStorage();
