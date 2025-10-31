const form = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoDate = document.getElementById("todo-date");
const todoBody = document.getElementById("todo-body");
const filterDate = document.getElementById("filter-date");

let todos = JSON.parse(localStorage.getItem("todos")) || [];

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function renderTodos(list = todos) {
  todoBody.innerHTML = "";

  const toRender = [...list].sort((a, b) => b.id - a.id);

  if (toRender.length === 0) {
    todoBody.innerHTML = `<tr><td colspan="5" class="empty">No task found</td></tr>`;
    return;
  }

  toRender.forEach((todo, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHtml(todo.text)}</td>
      <td>${todo.date}</td>
      <td class="status ${todo.completed ? "done" : "pending"}">
        ${todo.completed ? "Done" : "Pending"}
      </td>
      <td>
        <button class="action-btn" data-id="${todo.id}">✔</button>
        <button class="delete-btn" data-id="${todo.id}">🗑</button>
      </td>
    `;
    todoBody.appendChild(row);
  });

  todoBody.querySelectorAll(".action-btn").forEach((btn) => {
    btn.onclick = () => toggleComplete(Number(btn.dataset.id));
  });
    todoBody.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.onclick = async () => {
        const ok = await showConfirm("Hapus task ini?");
        if (ok) deleteTodo(Number(btn.dataset.id));
      };
    });
}

function showConfirm(message) {
  return new Promise((resolve) => {
    const modal = document.getElementById("confirm-modal");
    const msg = modal.querySelector(".confirm-message");
    const yes = document.getElementById("confirm-yes");
    const no = document.getElementById("confirm-no");

    msg.textContent = message;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    function cleanup(result) {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      yes.removeEventListener("click", onYes);
      no.removeEventListener("click", onNo);
      modal.removeEventListener("click", onOverlayClick);
      document.removeEventListener("keydown", onKey);
      resolve(result);
    }

    function onYes() { cleanup(true); }
    function onNo() { cleanup(false); }
    function onOverlayClick(e) { if (e.target === modal) cleanup(false); }
    function onKey(e) { if (e.key === "Escape") cleanup(false); }

    yes.addEventListener("click", onYes);
    no.addEventListener("click", onNo);
    modal.addEventListener("click", onOverlayClick);
    document.addEventListener("keydown", onKey);

    yes.focus();
  });
}


function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  const date = todoDate.value;

  if (!text || !date) {
    alert("Please fill in both fields!");
    return;
  }

  const todo = { id: Date.now(), text, date, completed: false };
  todos.unshift(todo);
  saveTodos();
  renderTodos();
  form.reset();
});

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

function toggleComplete(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  renderTodos();
}

filterDate.addEventListener("change", () => {
  const selected = filterDate.value;
  if (!selected) return renderTodos();
  const filtered = todos.filter((todo) => todo.date === selected);
  renderTodos(filtered);
});

window.onload = () => {
  renderTodos();
};
