const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const dueDateInput = document.getElementById("dueDate");
const categoryInput = document.getElementById("category");
const searchInput = document.getElementById("search");
const themeToggle = document.getElementById("themeToggle");

// Load tasks
function loadTasks() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  renderTasks(tasks);
}

// Save tasks
function saveTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks
function renderTasks(tasks) {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.classList.add("task-item");
    li.setAttribute("draggable", "true");

    if (task.completed) li.classList.add("completed");

    // Overdue check
    if (task.dueDate && new Date(task.dueDate) < new Date() && !task.completed) {
      li.classList.add("overdue");
    }

    const span = document.createElement("span");
    span.textContent = `${task.text} [${task.category}] ${task.dueDate ? "(Due: " + task.dueDate + ")" : ""}`;
    li.appendChild(span);

    const actions = document.createElement("div");
    actions.classList.add("actions");

    // Done button
    const doneBtn = document.createElement("button");
    doneBtn.innerHTML = '<i class="fa fa-check"></i>';
    doneBtn.classList.add("done");
    doneBtn.onclick = () => toggleComplete(index);

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.innerHTML = '<i class="fa fa-edit"></i>';
    editBtn.classList.add("edit");
    editBtn.onclick = () => editTask(index);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fa fa-trash"></i>';
    deleteBtn.classList.add("delete");
    deleteBtn.onclick = () => deleteTask(index);

    actions.appendChild(doneBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(actions);

    taskList.appendChild(li);
  });

  enableDragDrop();
}

// Add task
addBtn.addEventListener("click", () => {
  if (taskInput.value.trim() !== "") {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push({
      text: taskInput.value.trim(),
      completed: false,
      dueDate: dueDateInput.value,
      category: categoryInput.value
    });
    saveTasks(tasks);
    taskInput.value = "";
    dueDateInput.value = "";
    loadTasks();
  }
});

// Toggle complete
function toggleComplete(index) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks[index].completed = !tasks[index].completed;
  saveTasks(tasks);
  loadTasks();
}

// Edit task
function editTask(index) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const newTask = prompt("Edit task:", tasks[index].text);
  if (newTask !== null && newTask.trim() !== "") {
    tasks[index].text = newTask.trim();
    saveTasks(tasks);
    loadTasks();
  }
}

// Delete task
function deleteTask(index) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.splice(index, 1);
  saveTasks(tasks);
  loadTasks();
}

// Search tasks
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const filtered = tasks.filter(task => task.text.toLowerCase().includes(query));
  renderTasks(filtered);
});

// Dark mode toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀ Light Mode" : "🌙 Dark Mode";
});

// Drag & Drop
function enableDragDrop() {
  const items = document.querySelectorAll(".task-item");
  let draggedItem = null;

  items.forEach((item, index) => {
    item.addEventListener("dragstart", () => {
      draggedItem = item;
      setTimeout(() => item.style.display = "none", 0);
    });

    item.addEventListener("dragend", () => {
      setTimeout(() => {
        draggedItem.style.display = "flex";
        draggedItem = null;
        saveNewOrder();
      }, 0);
    });

    item.addEventListener("dragover", (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(taskList, e.clientY);
      if (afterElement == null) {
        taskList.appendChild(draggedItem);
      } else {
        taskList.insertBefore(draggedItem, afterElement);
      }
    });
  });
}

// Helper for drag positioning
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll(".task-item:not([style*='display: none'])")];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Save new order after drag
function saveNewOrder() {
  const tasks = [];
  document.querySelectorAll(".task-item span").forEach(span => {
    const text = span.textContent;
    const match = text.match(/^(.*?) \[(.*?)\](?: \(Due: (.*?)\))?$/);
    tasks.push({
      text: match[1],
      category: match[2],
      dueDate: match[3] || "",
      completed: span.parentElement.classList.contains("completed")
    });
  });
  saveTasks(tasks);
}

// Initial load
loadTasks();
