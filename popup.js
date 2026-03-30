let tasks = [];

// Ring circumference: 2 * π * r = 2 * π * 52 ≈ 326.7
const CIRCUMFERENCE = 2 * Math.PI * 52;
const ringProgress = document.querySelector(".ring-progress");

function updateRing(timer, timeOption) {
  if (!ringProgress || !timeOption) return;
  const totalSeconds = timeOption * 60;
  const remaining = Math.max(0, 1 - timer / totalSeconds);
  const offset = CIRCUMFERENCE * (1 - remaining);
  ringProgress.style.strokeDashoffset = offset;
}

function updateTime() {
  chrome.storage.local.get(["timer", "timeOption"], (res) => {
    const time = document.getElementById("time");
    const timer = res.timer || 0;
    const timeOption = res.timeOption || 25;

    const minutes = timeOption - Math.ceil(timer / 60);
    let seconds = "00";
    if (timer % 60 != 0) {
      seconds = 60 - (timer % 60);
    }
    time.textContent = `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;

    updateRing(timer, timeOption);
  });
}

if (ringProgress) {
  ringProgress.style.strokeDasharray = CIRCUMFERENCE;
  ringProgress.style.strokeDashoffset = 0;
}

updateTime();
setInterval(updateTime, 1000);

const startTimerBtn = document.getElementById("start-timer-btn");

startTimerBtn.addEventListener("click", () => {
  chrome.storage.local.get(["isRunning"], (res) => {
    chrome.storage.local.set({ isRunning: !res.isRunning }, () => {
      const running = !res.isRunning;
      const iconSpan = startTimerBtn.querySelector(".btn-icon");
      const labelSpan = startTimerBtn.querySelector(".btn-label");
      if (iconSpan) iconSpan.textContent = running ? "⏸" : "▶";
      if (labelSpan) labelSpan.textContent = running ? "Stop" : "Start";
      startTimerBtn.classList.toggle("btn-running", running);
    });
  });
});

const resetTimerBtn = document.getElementById("reset-timer-btn");
resetTimerBtn.addEventListener("click", () => {
  chrome.storage.local.set({ timer: 0, isRunning: false }, () => {
    const iconSpan = startTimerBtn.querySelector(".btn-icon");
    const labelSpan = startTimerBtn.querySelector(".btn-label");
    if (iconSpan) iconSpan.textContent = "▶";
    if (labelSpan) labelSpan.textContent = "Start";
    startTimerBtn.classList.remove("btn-running");
  });
});

const addTaskBtn = document.getElementById("add-task-btn");
addTaskBtn.addEventListener("click", () => addTask());

chrome.storage.sync.get(["tasks"], (data) => {
  tasks = data.tasks ? data.tasks : [];
  renderTasks();
});

function saveTasks() {
  chrome.storage.sync.set({ tasks });
}

function autoResize(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}

function renderTask(tasksLength) {
  const taskRow = document.createElement("div");
  taskRow.className = "task-item";

  const text = document.createElement("textarea");
  text.className = "task-input";
  text.placeholder = "Enter a task…";
  text.value = tasks[tasksLength];
  text.rows = 1;

  text.addEventListener("input", () => {
    autoResize(text);
    tasks[tasksLength] = text.value;
    saveTasks();
  });

  text.addEventListener("change", () => {
    tasks[tasksLength] = text.value;
    saveTasks();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "task-delete";
  deleteBtn.innerHTML = "&#x2715;";
  deleteBtn.title = "Delete task";
  deleteBtn.addEventListener("click", () => {
    deleteTask(tasksLength);
  });

  taskRow.appendChild(text);
  taskRow.appendChild(deleteBtn);

  const taskContainer = document.getElementById("task-container");
  taskContainer.appendChild(taskRow);

  // Resize after DOM insertion so scrollHeight is accurate
  requestAnimationFrame(() => autoResize(text));

  // Only focus brand-new empty tasks
  if (tasks[tasksLength] === "") text.focus();
}

function addTask() {
  const tasksLength = tasks.length;
  tasks.push("");
  renderTask(tasksLength);
  saveTasks();
}

function deleteTask(tasksLength) {
  tasks.splice(tasksLength, 1);
  renderTasks();
  saveTasks();
}

function renderTasks() {
  const tasksContainer = document.getElementById("task-container");
  tasksContainer.textContent = "";
  tasks.forEach((task, taskNum) => {
    renderTask(taskNum);
  });
}
