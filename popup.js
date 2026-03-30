let tasks = [];

function updateTime() {
  chrome.storage.local.get(["timer", "timeOption"], (res) => {
    const time = document.getElementById("time");
    const minutes = res.timeOption - Math.ceil(res.timer / 60);
    let seconds = "00";
    if (res.timer % 60 != 0) {
      seconds = 60 - (res.timer % 60);
    }
    time.textContent = `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  });
}

updateTime();
setInterval(updateTime, 1000);

const startTimerBtn = document.getElementById("start-timer-btn");

startTimerBtn.addEventListener("click", () => {
  chrome.storage.local.get(["isRunning"], (res) => {
    chrome.storage.local.set({ isRunning: !res.isRunning }, () => {
      startTimerBtn.textContent = res.isRunning ? "Start Timer" : "Stop Timer";
    });
  });
});

const resetTimerBtn = document.getElementById("reset-timer-btn");
resetTimerBtn.addEventListener("click", () => {
  chrome.storage.local.set({ timer: 0, isRunning: false }, () => {
    startTimerBtn.textContent = "Start Timer";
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

function renderTask(tasksLength) {
  const taskRow = document.createElement("div");

  const text = document.createElement("input");
  text.type = "text";
  text.placeholder = "Enter a task";
  text.value = tasks[tasksLength];
  text.addEventListener("change", () => {
    tasks[tasksLength] = text.value;
    saveTasks();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.textContent = "X";
  deleteBtn.addEventListener("click", () => {
    deleteTask(tasksLength);
  });

  taskRow.appendChild(text);
  taskRow.appendChild(deleteBtn);

  const taskContainer = document.getElementById("task-container");
  taskContainer.appendChild(taskRow);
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
